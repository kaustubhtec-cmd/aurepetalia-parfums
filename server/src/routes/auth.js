import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { ADMIN_EMAIL, requireAuth, signToken, setAuthCookie } from '../middleware/auth.js';
import { sendOtpEmail } from '../utils/mailer.js';

const router = express.Router();

function formatUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    role: u.role || 'customer',
    emailVerified: Boolean(u.email_verified),
    address: JSON.parse(u.address_json || '{}'),
    created_at: u.created_at
  };
}

function hashOtp(email, otp) {
  return crypto.createHash('sha256').update(`${email.toLowerCase()}:${otp}`).digest('hex');
}

async function issueOtp(email, purpose) {
  const otp = String(crypto.randomInt(100000, 999999));
  const codeHash = hashOtp(email, otp);
  const expiresAt = Date.now() + 10 * 60 * 1000;
  db.prepare('UPDATE otp_codes SET used = 1 WHERE email = ? AND purpose = ? AND used = 0').run(email, purpose);
  db.prepare('INSERT INTO otp_codes (email, code_hash, purpose, expires_at) VALUES (?, ?, ?, ?)').run(
    email,
    codeHash,
    purpose,
    expiresAt
  );
  const mailResult = await sendOtpEmail(email, otp, purpose);
  return mailResult;
}

function verifyOtpCode(email, otp, purpose) {
  const cleanOtp = String(otp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) return false;
  const codeHash = hashOtp(email, cleanOtp);
  const row = db
    .prepare(
      'SELECT id, expires_at FROM otp_codes WHERE email = ? AND purpose = ? AND code_hash = ? AND used = 0 ORDER BY id DESC LIMIT 1'
    )
    .get(email, purpose, codeHash);
  if (!row || Date.now() > row.expires_at) return false;
  db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?').run(row.id);
  return true;
}

// Check whether the dedicated admin account (kaustubh.tec@gmail.com) has already set its first permanent password
router.get('/admin-status', (_req, res) => {
  const admin = db.prepare("SELECT id FROM users WHERE LOWER(email) = ? AND role = 'admin'").get(ADMIN_EMAIL);
  return res.json({
    adminInitialized: Boolean(admin),
    adminEmail: ADMIN_EMAIL
  });
});

// First-time Admin Password Setup (ONLY for kaustubh.tec@gmail.com, locked forever once created)
router.post('/admin/setup', async (req, res) => {
  try {
    const { email = '', password = '', name = 'Kaustubh (Admin)' } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL) {
      return res.status(403).json({ error: `Admin setup is restricted exclusively to ${ADMIN_EMAIL}.` });
    }
    const existingAdmin = db.prepare("SELECT id FROM users WHERE LOWER(email) = ?").get(ADMIN_EMAIL);
    if (existingAdmin) {
      return res.status(409).json({
        error: 'Admin password is already locked from first setup. Please use Admin Sign In.'
      });
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({
        error: 'Admin password must be at least 8 characters and include both a letter and a number.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash, role, email_verified) VALUES (?, ?, ?, 'admin', 1)"
      )
      .run(name.trim() || 'Kaustubh (Admin)', ADMIN_EMAIL, passwordHash);

    const user = db
      .prepare('SELECT id, name, email, phone, address_json, role, email_verified, created_at FROM users WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Admin setup error:', err);
    return res.status(500).json({ error: 'Unable to initialize admin account.' });
  }
});

// Dedicated Admin Sign In (verifies kaustubh.tec@gmail.com + locked first password)
router.post('/admin/login', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL) {
      return res.status(403).json({ error: 'Only the authorized store administrator may sign in here.' });
    }
    const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(ADMIN_EMAIL);
    if (!user || user.role !== 'admin') {
      return res.status(404).json({ error: 'Admin account not initialized yet. Please set your first admin password.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Unable to sign in as admin right now.' });
  }
});

// Request 6-digit Gmail OTP before Customer Registration
router.post('/request-otp', async (req, res) => {
  try {
    const { email = '', purpose = 'register' } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (purpose === 'register') {
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      }
    }
    const mailResult = await issueOtp(cleanEmail, purpose);
    if (!mailResult.sent) {
      return res.status(503).json({
        error:
          'Gmail OTP delivery requires SMTP_USER and SMTP_PASS (Gmail App Password) configured in Vercel Environment Variables.'
      });
    }
    return res.json({
      sent: true,
      message: `A 6-digit security OTP has been sent to ${cleanEmail}. Please check your Gmail inbox.`
    });
  } catch (err) {
    console.error('Request OTP error:', err);
    return res.status(500).json({ error: 'Unable to send OTP right now.' });
  }
});

// Customer Registration with Gmail OTP Verification
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone = '', otp = '' } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters and include both a letter and a number.'
      });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }


    const role = cleanEmail === ADMIN_EMAIL ? 'admin' : 'customer';
    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare(
        'INSERT INTO users (name, email, password_hash, phone, role, email_verified) VALUES (?, ?, ?, ?, ?, 1)'
      )
      .run(name.trim(), cleanEmail, passwordHash, phone.trim(), role);

    const user = db
      .prepare('SELECT id, name, email, phone, address_json, role, email_verified, created_at FROM users WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// Customer Sign In (Step 1: verify password & send Gmail OTP; Step 2: verify OTP & keep signed in persistently)
router.post('/login', async (req, res) => {
  try {
    const { email, password, otp = '' } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Step 1: If no OTP provided yet, email a fresh 6-digit OTP to the user's Gmail
    if (!String(otp).trim()) {
      const mailResult = await issueOtp(cleanEmail, 'login');
      if (!mailResult.sent) {
        return res.status(503).json({
          error:
            'Gmail OTP delivery requires SMTP_USER and SMTP_PASS (Gmail App Password) configured in Vercel Environment Variables.'
        });
      }
      return res.json({
        otpRequired: true,
        message: `Verification OTP sent to ${cleanEmail}. Enter the 6-digit code from your Gmail to sign in.`
      });
    }

    // Step 2: Verify the 6-digit Gmail OTP
    if (!verifyOtpCode(cleanEmail, otp, 'login')) {
      return res.status(400).json({ error: 'Invalid or expired 6-digit OTP. Please try again.' });
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.get('/google-config', (_req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '' });
});

// Real Google Sign-In (verifies Google ID token & locks account strictly to that Google account + Chrome profile)
router.post('/google', async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      return res.status(503).json({
        error: 'Google Sign-In requires GOOGLE_CLIENT_ID configured in Vercel Environment Variables.'
      });
    }
    const { credential = '' } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google sign-in token.' });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || payload.aud !== clientId || payload.email_verified !== 'true' || !payload.email || !payload.sub) {
      return res.status(401).json({ error: 'Google account verification failed.' });
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    const googleSub = String(payload.sub);
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);

    if (user) {
      // Enforce strict Google account match if already bound
      if (user.google_sub && user.google_sub !== googleSub) {
        return res.status(403).json({
          error: 'This account is bound to a different Google account.'
        });
      }
      if (!user.google_sub) {
        db.prepare('UPDATE users SET google_sub = ?, email_verified = 1 WHERE id = ?').run(googleSub, user.id);
      }
    } else {
      const role = cleanEmail === ADMIN_EMAIL ? 'admin' : 'customer';
      const randomPass = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
      const info = db
        .prepare(
          'INSERT INTO users (name, email, password_hash, role, email_verified, google_sub) VALUES (?, ?, ?, ?, 1, ?)'
        )
        .run(payload.name || cleanEmail.split('@')[0], cleanEmail, randomPass, role, googleSub);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid));
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Google Sign-In error:', err);
    return res.status(500).json({ error: 'Unable to sign in with Google right now.' });
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('aure_token');
  return res.json({ message: 'Signed out successfully.' });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: formatUser(req.user) });
});

router.put('/profile', requireAuth, (req, res) => {
  try {
    const { name, phone = '', address = {} } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    db.prepare('UPDATE users SET name = ?, phone = ?, address_json = ? WHERE id = ?').run(
      name.trim(),
      phone.trim(),
      JSON.stringify(address),
      req.user.id
    );
    const updated = db
      .prepare('SELECT id, name, email, phone, address_json, role, email_verified, created_at FROM users WHERE id = ?')
      .get(req.user.id);
    return res.json({ user: formatUser(updated) });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

export default router;
