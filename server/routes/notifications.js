import { Router } from 'express';
import { Notification } from '../models/index.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.get('/', requireAuth, async (req, res) =>
  res.json(await Notification.find({ user: req.user._id }).sort('-createdAt').limit(20)));
router.patch('/read', requireAuth, async (req, res) => {
  await Notification.updateMany({ user: req.user._id }, { read: true });
  res.status(204).end();
});
export default router;