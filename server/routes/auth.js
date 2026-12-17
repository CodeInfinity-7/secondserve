import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomInt } from 'node:crypto';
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
// Emails a 6-digit code through Brevo's HTTPS API
async function sendCode(to, code) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender: { email: process.env.MAIL_FROM, name: 'SecondServe' }, to: [{ email: to }],
      subject: 'Your SecondServe reset code', textContent: `Your code is ${code}. It expires in 15 minutes.` })
  });
  if (!res.ok) console.error('Email failed', res.status, await res.text());
}

router.post('/forgot', async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email).toLowerCase() });
  // One code per minute; the reply never reveals whether the email exists
  if (user && !(user.resetExpires > Date.now() + 14 * 60000)) {
    const code = String(randomInt(100000, 1000000));
    Object.assign(user, { resetHash: await bcrypt.hash(code, 10), resetExpires: new Date(Date.now() + 15 * 60000), resetTries: 0 });
    await user.save();
    await sendCode(user.email, code);
  }
  res.json({ message: 'If that email is registered, a code has been sent' });
});

router.post('/reset', async (req, res) => {
  const { email, code, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ error: 'Password needs at least 6 characters' });
  // Counting the attempt first blocks guessing: 5 tries per code
  const user = await User.findOneAndUpdate(
    { email: String(email).toLowerCase(), resetExpires: { $gt: new Date() }, resetTries: { $lt: 5 } },
    { $inc: { resetTries: 1 } });
  if (!user || !(await bcrypt.compare(String(code), user.resetHash)))
    return res.status(400).json({ error: 'Wrong or expired code' });
  user.password = await bcrypt.hash(password, 10);
  user.resetHash = user.resetExpires = undefined;
  await user.save();
  res.json(session(user));
});

export default router;