import jwt from 'jsonwebtoken';
import { User } from './models/index.js';

export async function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = await User.findById(jwt.verify(token, process.env.JWT_SECRET).id);
  } catch {
    req.user = null;
  }
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  next();
}
