import express from 'express';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import donations from './routes/donations.js';
import drives from './routes/drives.js';
import notifications from './routes/notifications.js';
import { Donation, User } from './models/index.js';

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');

const app = express();
app.use(express.json({ limit: '300kb' }));
app.use('/api/auth', auth);
app.use('/api/donations', donations);
app.use('/api/drives', drives);
app.use('/api/notifications', notifications);
app.use(express.static(fileURLToPath(new URL('../client/dist', import.meta.url))));
app.get('/api/stats', async (req, res) => res.json({
  users: await User.countDocuments(),
  donations: await Donation.countDocuments(),
  collected: await Donation.countDocuments({ status: 'collected' })
}));

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
  if (['ValidationError', 'CastError'].includes(err.name)) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong' });
});

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('API running'));