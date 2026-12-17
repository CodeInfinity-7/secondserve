import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = { type: String, required: true, trim: true, maxlength: 100 };
const ref = { type: Schema.Types.ObjectId, ref: 'User' };

export const User = model('User', new Schema({
  name: text,
  email: { ...text, unique: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true },
  resetHash: String,
  resetExpires: Date,
  resetTries: Number,
  city: { type: String, maxlength: 60 },
  phone: { type: String, maxlength: 20 },
  bio: { type: String, maxlength: 200 },
  avatar: { type: String, maxlength: 200000 },
  role: { type: String, enum: ['donor', 'ngo', 'admin'], default: 'donor' }
}, { timestamps: true }));

const point = new Schema({
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: { type: [Number], required: true } // [longitude, latitude]
}, { _id: false });

const donation = new Schema({
  title: text,
  category: { type: String, required: true, enum: ['Food', 'Clothes', 'Books', 'Other'] },
  quantity: text,
  location: text,
  coords: point,
  diet: { type: String, enum: ['veg', 'non-veg', 'vegan'] },
  allergens: [{ type: String, enum: ['nuts', 'milk', 'gluten', 'egg', 'soy', 'seafood'] }],
  expiresAt: Date,
  repeat: { type: String, enum: ['none', 'daily', 'weekly'], default: 'none' },
  status: { type: String, enum: ['available', 'requested', 'claimed', 'collected'], default: 'available' },
  donor: { ...ref, required: true },
  claimedBy: ref,
  waitlist: [ref],
  messages: [{ from: ref, text: { type: String, maxlength: 300 }, at: { type: Date, default: Date.now } }]
}, { timestamps: true });
donation.index({ coords: '2dsphere' });
// Show how many are waiting, not who they are
donation.set('toJSON', { transform: (doc, out) => { out.waitlistCount = out.waitlist?.length ?? 0; delete out.waitlist; delete out.messages; return out; } });

export const Donation = model('Donation', donation);
export const Notification = model('Notification', new Schema({
  user: { ...ref, required: true, index: true },
  text: { type: String, required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true }));