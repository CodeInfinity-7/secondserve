import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { requireAuth } from '../auth.js';

const router = Router();
const profile = (u) => ({ id: u.id, name: u.name, role: u.role });
const session = (u) => ({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '1d' }), user: profile(u) });

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ error: 'Password needs at least 6 characters' });
  const user = await User.create({
    name, email, password: await bcrypt.hash(password, 10),
    role: role === 'ngo' ? 'ngo' : 'donor' // nobody can sign up as admin
  });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json(session(user));
});

const full = (u) => ({ ...profile(u), city: u.city, phone: u.phone, bio: u.bio, avatar: u.avatar });
router.get('/me', requireAuth, (req, res) => res.json(full(req.user)));
router.put('/me', requireAuth, async (req, res) => {
  for (const key of ['name', 'city', 'phone', 'bio', 'avatar'])
    if (typeof req.body?.[key] === 'string') req.user[key] = req.body[key];
  await req.user.save();
  res.json(full(req.user));
});
export default router;
