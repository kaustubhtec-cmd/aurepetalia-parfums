import express from 'express';
import { db } from '../db.js';

const router = express.Router();

router.post('/newsletter', (req, res) => {
  const { email = '' } = req.body;
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(clean);
  if (existing) {
    return res.json({ message: 'You are already part of the Aurepetalia fragrance circle.' });
  }
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(clean);
  return res
    .status(201)
    .json({ message: 'Welcome to Aurepetalia Parfums. Enjoy 20% off your first order with code FIRST20.' });
});

router.post('/contact', (req, res) => {
  const { name = '', email = '', subject = '', message = '' } = req.body;
  if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
    return res.status(400).json({ error: 'Please complete all fields before sending.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(
    name.trim(),
    email.trim().toLowerCase(),
    subject.trim(),
    message.trim()
  );
  return res.status(201).json({
    message: 'Thank you for reaching out. Our fragrance concierge will respond within 24 hours.'
  });
});

router.post('/visit', (req, res) => {
  try {
    const { visitorId = '', path: pagePath = '/', referrer = '' } = req.body || {};
    const vid = String(visitorId || 'anon').slice(0, 64);
    const cleanPath = String(pagePath || '/').slice(0, 160);
    const cleanRef = String(referrer || '').slice(0, 200);
    db.prepare('INSERT INTO site_visits (visitor_id, path, referrer) VALUES (?, ?, ?)').run(vid, cleanPath, cleanRef);
    res.json({ recorded: true });
  } catch {
    res.json({ recorded: false });
  }
});

export default router;
