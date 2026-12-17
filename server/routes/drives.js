import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../auth.js';

const { Schema, model } = mongoose;
const text = { type: String, required: true, trim: true, maxlength: 100 };
const Drive = model('Drive', new Schema({
  title: text, items: text, venue: text, contact: text,
  date: { type: Date, required: true },
  organiser: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true }));

const router = Router();
// Everyone can see upcoming drives
router.get('/', async (req, res) => {
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  res.json(await Drive.find({ date: { $gte: today } }).sort('date').populate('organiser', 'name'));
});
router.post('/', requireAuth, async (req, res) => {
  const { title, items, venue, contact, date } = req.body ?? {};
  res.status(201).json(await Drive.create({ title, items, venue, contact, date, organiser: req.user._id }));
});
router.delete('/:id', requireAuth, async (req, res) => {
  const owner = req.user.role === 'admin' ? {} : { organiser: req.user._id };
  if (!await Drive.findOneAndDelete({ _id: req.params.id, ...owner })) return res.status(404).json({ error: 'Not found or not yours' });
  res.status(204).end();
});
export default router;