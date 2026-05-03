import express from 'express';
import { db } from '../lib/db.ts';
import { hashPassword, comparePassword, generateToken, authenticate } from '../lib/auth.ts';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({ id: user.id, username: user.username, role: user.role });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/register-initial-admin', async (req, res) => {
  // Only allowed if no admin exists
  const adminCount = (db.prepare("SELECT count(*) as count FROM users WHERE role = 'admin'").get() as any).count;
  if (adminCount > 0) {
    return res.status(400).json({ message: 'Admin already exists' });
  }

  const { username, password, email, name } = req.body;
  const id = Math.random().toString(36).substring(2, 11);
  const passwordHash = await hashPassword(password);

  try {
    db.prepare('INSERT INTO users (id, username, password_hash, role, email, name) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, username, passwordHash, 'admin', email, name);
    res.status(201).json({ message: 'Admin created' });
  } catch (err) {
    res.status(500).json({ message: 'Creation failed' });
  }
});

router.get('/me', authenticate, async (req: any, res) => {
  const user = db.prepare('SELECT id, username, role, email, name, department FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

export default router;
