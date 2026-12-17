// Removes the old demo data and publishes sample donations from your account: npm run seed
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Donation } from './models/index.js';

const { MONGO_URI, SEED_EMAIL, SEED_PASSWORD } = process.env;
if (!SEED_EMAIL || !SEED_PASSWORD) throw new Error('Add SEED_EMAIL and SEED_PASSWORD to .env');
await mongoose.connect(MONGO_URI);

const old = await User.find({ email: /@demo\.com$/ });
await Donation.deleteMany({ donor: { $in: old.map((u) => u._id) } });
await Donation.updateMany({ claimedBy: { $in: old.map((u) => u._id) } }, { status: 'available', $unset: { claimedBy: 1 }, messages: [] });
await User.deleteMany({ _id: { $in: old.map((u) => u._id) } });

// An existing account keeps its own password
const me = await User.findOneAndUpdate({ email: SEED_EMAIL.toLowerCase() },
  { $setOnInsert: { name: 'Moulya', role: 'donor', password: await bcrypt.hash(SEED_PASSWORD, 10) } },
  { upsert: true, new: true });

const rows = [
  ['Veg biryani, Spice Garden', 'Food', '30 plates', 'Madhapur'],
  ['Idli sambar, Udupi Tiffins', 'Food', '40 plates', 'Kukatpally'],
  ['Lunch meals, Lotus Banquet', 'Food', '80 plates', 'Secunderabad'],
  ['Bread and buns, Daily Crumb', 'Food', '25 packets', 'Ameerpet'],
  ['Chapati curry, Punjabi Rasoi', 'Food', '35 plates', 'Gachibowli'],
  ['Curd rice, Temple View Mess', 'Food', '50 boxes', 'Dilsukhnagar'],
  ['Veg pulao, Green Leaf Cafe', 'Food', '20 plates', 'Banjara Hills'],
  ['Pongal, Morning Bowl', 'Food', '30 boxes', 'Miyapur'],
  ['Fried rice, Wok Corner', 'Food', '18 plates', 'Kondapur'],
  ['Sweets, Mithai Ghar', 'Food', '15 boxes', 'Abids'],
  ['Winter sweaters', 'Clothes', '12 pieces', 'Miyapur'],
  ['Kids clothes', 'Clothes', '20 pieces', 'Uppal'],
  ['Sarees and kurtas', 'Clothes', '15 pieces', 'LB Nagar'],
  ['Blankets', 'Clothes', '10 pieces', 'Tarnaka']
];
await Donation.deleteMany({ donor: me._id, title: { $in: rows.map((r) => r[0]) } });
await Donation.create(rows.map(([title, category, quantity, area]) => ({ title, category, quantity, location: `${area}, Hyderabad`, donor: me._id })));
console.log(`Published ${rows.length} donations from ${me.email}`);
await mongoose.disconnect();