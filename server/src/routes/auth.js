import express from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { requireAuth, signToken, setAuthCookie } from '../middleware/auth.js';

const router = express.Router();

function formatUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    address: JSON.parse(u.address_json || '{}'),
    created_at: u.created_at
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone = '' } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters and include both a letter and a number.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare('INSERT INTO users (name, email, password_hash, phone) VALUES (?, ?, ?, ?)')
      .run(name.trim(), cleanEmail, passwordHash, phone.trim());

    const user = db
      .prepare('SELECT id, name, email, phone, address_json, created_at FROM users WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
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
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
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
      .prepare('SELECT id, name, email, phone, address_json, created_at FROM users WHERE id = ?')
      .get(req.user.id);
    return res.json({ user: formatUser(updated) });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

export default router;
