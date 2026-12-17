import { Router } from 'express';
import { Donation, Notification } from '../models/index.js';
import { requireAuth } from '../auth.js';

const router = Router();
const FIELDS = ['title', 'category', 'quantity', 'location', 'diet', 'allergens', 'expiresAt', 'repeat'];
const pick = (body = {}) => {
  const data = Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
  if (body.lat !== undefined && body.lng !== undefined) data.coords = { coordinates: [Number(body.lng), Number(body.lat)] };
  return data;
};
const notExpired = () => ({ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] });
const notify = (user, text) => user && Notification.create({ user, text }).catch(console.error);
const refuse = (res, error) => res.status(409).json({ error });

// /api/donations?category=Food&diet=veg&q=rice&lat=17.4&lng=78.5&km=10&page=1
router.get('/', async (req, res) => {
  const { category, status, diet, q, lat, lng, km = 10, page = 1, limit = 50 } = req.query;
  const filter = {};
  for (const [key, value] of Object.entries({ category, status, diet })) if (value) filter[key] = String(value);
  if (q) filter.title = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (lat && lng) filter.coords = { $geoWithin: { $centerSphere: [[Number(lng), Number(lat)], Number(km) / 6378.1] } };
  // Expired posts that nobody claimed are hidden
  filter.$and = [{ $or: [{ status: { $ne: 'available' } }, notExpired()] }];
  const size = Math.min(Math.max(Number(limit) || 50, 1), 100);
  res.json(await Donation.find(filter).sort('-createdAt')
    .skip((Math.max(Number(page) || 1, 1) - 1) * size).limit(size).populate('donor', 'name city bio'));
});

router.get('/mine', requireAuth, async (req, res) => {
  const me = req.user._id;
  res.json({
    posted: await Donation.find({ donor: me }).sort('-createdAt').populate('claimedBy', 'name'),
    claimed: await Donation.find({ claimedBy: me }).sort('-createdAt').populate('donor', 'name city bio'),
    waiting: await Donation.find({ waitlist: me, status: { $in: ['requested', 'claimed'] } }).sort('-createdAt')
  });
});

router.post('/', requireAuth, async (req, res) => {
  res.status(201).json(await Donation.create({ ...pick(req.body), donor: req.user._id }));
});

router.patch('/:id', requireAuth, async (req, res) => {
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, donor: req.user._id, status: 'available' },
    pick(req.body), { new: true, runValidators: true });
  if (!item) return refuse(res, 'Only your unclaimed posts can be edited');
  res.json(item);
});

router.patch('/:id/claim', requireAuth, async (req, res) => {
  // One atomic update, so two people cannot claim the same item
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: 'available', donor: { $ne: req.user._id }, ...notExpired() },
    { status: 'requested', claimedBy: req.user._id }, { new: true });
  if (!item) return refuse(res, 'This item cannot be claimed');
  await notify(item.donor, `${req.user.name} wants to claim "${item.title}"`);
  res.json(item);
});

router.post('/:id/waitlist', requireAuth, async (req, res) => {
  const me = req.user._id;
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ['requested', 'claimed'] }, donor: { $ne: me }, claimedBy: { $ne: me } },
    { $addToSet: { waitlist: me } }, { new: true });
  if (!item) return refuse(res, 'You cannot join this waitlist');
  res.json(item);
});

router.delete('/:id/waitlist', requireAuth, async (req, res) => {
  await Donation.updateOne({ _id: req.params.id }, { $pull: { waitlist: req.user._id } });
  res.status(204).end();
});

// Free the item; the first person waiting becomes the next request
const release = [{ $set: {
  claimedBy: { $arrayElemAt: ['$waitlist', 0] },
  status: { $cond: [{ $gt: [{ $size: '$waitlist' }, 0] }, 'requested', 'available'] },
  waitlist: { $slice: ['$waitlist', 1, { $max: [{ $size: '$waitlist' }, 1] }] },
  messages: []
} }];

router.patch('/:id/unclaim', requireAuth, async (req, res) => {
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ['requested', 'claimed'] }, claimedBy: req.user._id }, release, { new: true });
  if (!item) return refuse(res, 'You have not claimed this item');
  await notify(item.donor, `${req.user.name} cancelled the claim on "${item.title}"`);
  await notify(item.claimedBy, `"${item.title}" moved from the waitlist to you`);
  res.json(item);
});

router.patch('/:id/accept', requireAuth, async (req, res) => {
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, donor: req.user._id, status: 'requested' }, { status: 'claimed' }, { new: true });
  if (!item) return refuse(res, 'There is no request to accept');
  await notify(item.claimedBy, `Your claim on "${item.title}" was accepted`);
  res.json(item);
});

router.patch('/:id/decline', requireAuth, async (req, res) => {
  const before = await Donation.findById(req.params.id);
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, donor: req.user._id, status: 'requested' }, release, { new: true });
  if (!item) return refuse(res, 'There is no request to decline');
  await notify(before.claimedBy, `Your claim on "${item.title}" was declined`);
  await notify(item.claimedBy, `"${item.title}" moved from the waitlist to you`);
  res.json(item);
});

// Chat opens only between donor and claimer, after the donor accepts
const chat = (req) => ({ _id: req.params.id, status: 'claimed', $or: [{ donor: req.user._id }, { claimedBy: req.user._id }] });

router.get('/:id/messages', requireAuth, async (req, res) => {
  const item = await Donation.findOne(chat(req)).populate('donor claimedBy', 'name phone');
  if (!item) return refuse(res, 'Chat opens after the claim is accepted');
  const other = item.donor.id === req.user.id ? item.claimedBy : item.donor;
  res.json({ contact: { name: other.name, phone: other.phone }, messages: item.messages });
});

router.post('/:id/messages', requireAuth, async (req, res) => {
  const text = String(req.body?.text ?? '').trim().slice(0, 300);
  if (!text) return res.status(400).json({ error: 'Type a message' });
  const item = await Donation.findOneAndUpdate(chat(req), { $push: { messages: { from: req.user._id, text } } });
  if (!item) return refuse(res, 'Chat opens after the claim is accepted');
  res.status(201).end();
});

router.patch('/:id/collected', requireAuth, async (req, res) => {
  const me = req.user._id;
  const item = await Donation.findOneAndUpdate(
    { _id: req.params.id, status: 'claimed', $or: [{ donor: me }, { claimedBy: me }] },
    { status: 'collected', waitlist: [] }, { new: true });
  if (!item) return refuse(res, 'This item cannot be marked collected');
  await notify(String(item.donor) === req.user.id ? item.claimedBy : item.donor, `"${item.title}" was marked collected`);
  // Repeat listings: post the next one once this one is collected
  if (item.repeat !== 'none') {
    const gap = (item.repeat === 'daily' ? 1 : 7) * 86400000;
    const next = Object.fromEntries(FIELDS.map((f) => [f, item[f]]));
    if (item.expiresAt) next.expiresAt = new Date(Math.max(item.expiresAt.getTime(), Date.now()) + gap);
    await Donation.create({ ...next, coords: item.coords, donor: item.donor });
  }
  res.json(item);
});

router.get('/:id/certificate', requireAuth, async (req, res) => {
  const item = await Donation.findOne({ _id: req.params.id, donor: req.user._id, status: 'collected' })
    .populate('claimedBy', 'name');
  if (!item) return res.status(404).json({ error: 'No certificate for this item' });
  res.json({ donor: req.user.name, receiver: item.claimedBy?.name, item: item.title, quantity: item.quantity, date: item.updatedAt });
});

router.delete('/:id', requireAuth, async (req, res) => {
  const owner = req.user.role === 'admin' ? {} : { donor: req.user._id };
  const item = await Donation.findOneAndDelete({ _id: req.params.id, ...owner });
  if (!item) return res.status(404).json({ error: 'Not found or not yours' });
  res.status(204).end();
});
export default router;