import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';
import Home from './Home.jsx';
import './style.css';
import './app.css';

const CATS = ['Food', 'Clothes', 'Books', 'Other'];
const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };

function Forgot({ onDone, cancel }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    const data = values(e); setError('');
    try {
      if (!sent) { await api('/auth/forgot', 'POST', data); setEmail(data.email); setSent(true); }
      else onDone(await api('/auth/reset', 'POST', { ...data, email }));
    } catch (x) { setError(x.message); }
  }
  return (
    <div className="ss-login">
      <div className="ss-box">
        <h1>Reset <span>password</span></h1>
        <p>{sent ? 'If that email is registered, we sent it a 6-digit code.' : 'Enter your account email.'}</p>
        <form onSubmit={submit}>
          {!sent
            ? <label key="email">Email<input name="email" type="email" required /></label>
            : <div key="code">
                <label>Code<input name="code" inputMode="numeric" maxLength="6" required /></label>
                <label>New password<input name="password" type="password" minLength="6" required /></label>
              </div>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="ss-main">{sent ? 'Change password' : 'Send code'}</button>
          <button type="button" className="ss-link" onClick={cancel}>← Back to sign in</button>
        </form>
      </div>
    </div>
  );
}

function Bell() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const load = () => api('/notifications').then(setRows).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, []);
  const unread = rows.filter((n) => !n.read).length;
  function toggle() {
    setOpen(!open);
    if (open && unread) api('/notifications/read', 'PATCH').then(load).catch(() => {});
  }
  return (
    <div className="bell">
      <button onClick={toggle}>Notifications{unread > 0 && <b>{unread}</b>}</button>
      {open && <ul>{rows.length ? rows.map((n) => <li key={n._id} className={n.read ? '' : 'new'}>{n.text}<small>{new Date(n.createdAt).toLocaleString('en-IN')}</small></li>) : <li>No notifications yet.</li>}</ul>}
    </div>
  );
}

function Auth({ onDone, back }) {
  const [forgot, setForgot] = useState(false);
  const [join, setJoin] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    const data = values(e); setBusy(true); setError('');
    try { onDone(await api(`/auth/${join ? 'register' : 'login'}`, 'POST', data)); }
    catch (x) { setError(x.message); setBusy(false); }
  }
  if (forgot) return <Forgot onDone={onDone} cancel={() => setForgot(false)} />;
  return (
    <div className="ss-login">
      <div className="ss-box">
        <button className="ss-link" onClick={back}>← Back to home</button>
        <h1>{join ? <>Join <span>SecondServe</span></> : <>Welcome <span>back</span></>}</h1>
        <p>{join ? 'Create an account and start sharing.' : 'Sign in to your SecondServe account'}</p>
        <form onSubmit={submit}>
          {join && <><label>Name<input name="name" placeholder="Your name" required /></label>
            <label>I am a<select name="role"><option value="donor">Donor or restaurant</option><option value="ngo">NGO or volunteer</option></select></label></>}
          <label>Email<input name="email" type="email" placeholder="you@example.com" required /></label>
          <label>Password<span className="ss-pw"><input name="password" type={show ? 'text' : 'password'} placeholder="6+ characters" minLength="6" required />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span></label>
          {error && <p className="error" role="alert">{error}</p>}
          {!join && <button type="button" className="ss-link" onClick={() => setForgot(true)}>Forgot password?</button>}
          <button className="ss-main" disabled={busy}>{busy ? 'Please wait…' : join ? 'Create account' : 'Sign in'}</button>
          <button type="button" className="ss-link" onClick={() => { setJoin(!join); setError(''); }}>{join ? 'Have an account? Log in' : 'New here? Sign up'}</button>
        </form>
      </div>
      <div className="ss-scene" aria-hidden="true">
        {[['🍲', 'Veg meals', '25 plates, pickup by 9 pm'], ['📚', 'School books', '8 books, ready today'], ['🧥', 'Winter clothes', '12 pieces']].map(([i, t, d]) => <div key={t}><span>{i}</span><b>{t}</b><small>{d}</small></div>)}
      </div>
    </div>
  );
}

const Bowl = () => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18a9 9 0 0 1-18 0zM8 22h8M12 9S8 6.8 8 4.5a2 2 0 0 1 4-.5 2 2 0 0 1 4 .5C16 6.8 12 9 12 9z" /></svg>;

const GiveArt = () => (
  <div className="ss-art">
    <svg viewBox="0 0 320 300" aria-hidden="true">
      <ellipse cx="160" cy="272" rx="110" ry="12" fill="#5b458f1f" />
      <path className="drop" d="M70 40c-14-22-46 0-24 22l24 20 24-20c22-22-10-44-24-22z" fill="#f4a7b9" />
      <path className="drop d2" d="M140 30l-28 16 10 20 10-5v36h48V61l10 5 10-20-28-16c-6 12-26 12-32 0z" fill="#a9c8ef" />
      <g className="drop d3"><circle cx="248" cy="66" r="26" fill="#9fc6ae" /><path d="M248 40q2-16 16-18" stroke="#6b8f7a" strokeWidth="5" fill="none" /></g>
      <path d="M70 160h180l-14 105H84z" fill="#c9b8f2" />
      <path d="M70 160l-30-30h90l30 30zM250 160l30-30h-90l-30 30z" fill="#ddd0f7" />
      <path d="M160 235s-30-18-30-38a15 15 0 0 1 30-6 15 15 0 0 1 30 6c0 20-30 38-30 38z" fill="#fff" />
    </svg>
    <p>Your spare can be someone’s <b>next meal</b>.</p>
  </div>
);

function Chat({ item, me, close }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const path = `/donations/${item._id}/messages`;
  const load = () => api(path).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [item._id]);
  async function send(e) {
    const form = e.target, data = values(e);
    try { await api(path, 'POST', data); form.reset(); load(); } catch (x) { setError(x.message); }
  }
  return (
    <aside className="ss-chat" aria-label="Chat">
      <header><div><b>{data?.contact.name || 'Chat'}</b><small>{item.title}{data?.contact.phone && `, ${data.contact.phone}`}</small></div><button onClick={close}>Close</button></header>
      <div className="ss-msgs">{error || data?.messages.map((m) => <p key={m._id} className={m.from === me ? 'me' : ''}>{m.text}</p>)}</div>
      <form onSubmit={send}><input name="text" placeholder="Type a message" maxLength="300" required /><button>Send</button></form>
    </aside>
  );
}

function Drives({ me, setError }) {
  const [rows, setRows] = useState([]);
  const load = () => api('/drives').then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  async function publish(e) {
    const form = e.target, data = values(e);
    try { await api('/drives', 'POST', data); form.reset(); load(); } catch (x) { setError(x.message); }
  }
  return (
    <>
      <form className="dv-form" onSubmit={publish}>
        <h2>Publish a drive</h2>
        <label>Drive name<input name="title" required /></label>
        <label>Venue<input name="venue" required /></label>
        <label className="wide">What should people bring?<input name="items" required /></label>
        <label>Date<input name="date" type="date" min={new Date().toLocaleDateString('en-CA')} required /></label>
        <label>Contact details (visible to everyone)<input name="contact" required /></label>
        <button className="btn">Publish drive</button>
      </form>
      <h2 className="dv-sub">Upcoming drives</h2>
      <div className="dv-list">{rows.map((d) => (
        <article className="dv" key={d._id}>
          <time><b>{new Date(d.date).getDate()}</b>{new Date(d.date).toLocaleDateString('en-IN', { month: 'short' })}</time>
          <div>
            <h3>{d.title}</h3>
            <p>{d.items}</p>
            <small>Venue: {d.venue} · Contact: {d.contact} · Organised by {d.organiser?.name}</small>
          </div>
          {d.organiser?._id === me && <button onClick={() => api(`/drives/${d._id}`, 'DELETE').then(load).catch((e) => setError(e.message))}>Remove</button>}
        </article>))}</div>
      {!rows.length && <p>No upcoming drives yet.</p>}
    </>
  );
}

function HomeDrives({ open }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/drives').then(setRows).catch(() => {}); }, []);
  if (!rows.length) return null;
  return (
    <section className="hd">
      <div className="hd-head"><h2>Upcoming drives</h2><button onClick={open}>View all</button></div>
      <div className="dv-list">{rows.map((d) => (
        <article className="dv" key={d._id}>
          <time><b>{new Date(d.date).getDate()}</b>{new Date(d.date).toLocaleDateString('en-IN', { month: 'short' })}</time>
          <div>
            <h3>{d.title}</h3>
            <p>{d.items}</p>
            <small>Venue: {d.venue} · Contact: {d.contact} · Organised by {d.organiser?.name}</small>
          </div>
        </article>))}</div>
    </section>
  );
}

function Profile({ setError, onSaved }) {
  const [u, setU] = useState(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { api('/auth/me').then(setU).catch((e) => setError(e.message)); }, []);
  if (!u) return <p>Loading…</p>;
  const set = (patch) => { setU({ ...u, ...patch }); setSaved(false); };
  function photo(e) {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 240;
      const s = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 240, 240);
      set({ avatar: c.toDataURL('image/jpeg', 0.8) });
    };
    img.src = URL.createObjectURL(file);
  }
  async function save(e) {
    e.preventDefault();
    try { onSaved(await api('/auth/me', 'PUT', u)); setSaved(true); } catch (x) { setError(x.message); }
  }
  const role = u.role === 'ngo' ? 'NGO / Volunteer' : 'Donor';
  const done = Math.round(['name', 'city', 'phone', 'bio', 'avatar'].filter((k) => u[k]).length * 20);
  const field = (k, label, hint) => (
    <label className={k === 'bio' ? 'pf-wide' : ''}>{label}
      {k === 'bio'
        ? <textarea rows="4" placeholder={hint} value={u[k] || ''} onChange={(e) => set({ [k]: e.target.value })} />
        : <input type={k === 'phone' ? 'tel' : 'text'} placeholder={hint} value={u[k] || ''} onChange={(e) => set({ [k]: e.target.value })} required={k === 'name'} />}
    </label>
  );
  return (
    <div className="pf">
      <aside className="pf-card pf-side">
        <div className="pf-cover" />
        <label className="pf-face" title="Change photo">
          {u.avatar ? <img src={u.avatar} alt="Your profile" /> : u.name.charAt(0).toUpperCase()}
          <input type="file" accept="image/*" hidden onChange={photo} />
        </label>
        <h2>{u.name}</h2>
        <span className="pf-role">{role}</span>
        {u.city && <p>{u.city}</p>}
        <p className="pf-hint">Tap the circle to change your photo</p>
        <div className="pf-meter">
          <div><span>Profile completed</span><b>{done}%</b></div>
          <progress max="100" value={done} />
        </div>
      </aside>
      <form className="pf-card pf-form" onSubmit={save}>
        <div className="pf-wide">
          <h3>About you</h3>
          <p>Help donors and receivers know who they are dealing with.</p>
        </div>
        {field('name', 'Full name', 'Your name')}
        {field('city', 'City', 'e.g. Hyderabad')}
        <div className="pf-wide">{field('phone', 'Phone', '10-digit mobile number')}</div>
        {field('bio', 'Bio', 'Tell people what you give or collect')}
        <button className="pf-save pf-wide">{saved ? '✓ Saved' : 'Save changes'}</button>
      </form>
    </div>
  );
}

function Dashboard({ user, logout, home, onSaved }) {
  const [page, setPage] = useState('Browse');
  const [items, setItems] = useState([]);
  const [mine, setMine] = useState({ posted: [], claimed: [], waiting: [] });
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [cert, setCert] = useState(null);
  const [chat, setChat] = useState(null);
  const [tab, setTab] = useState('My posts');
  const load = async () => { setItems(await api('/donations')); setMine(await api('/donations/mine')); };
  useEffect(() => { const sync = () => load().catch((e) => setError(e.message)); sync(); const t = setInterval(sync, 5000); return () => clearInterval(t); }, [page]);
  async function run(path, method, body) {
    setError('');
    try { await api(path, method, body); await load(); return true; } catch (e) { setError(e.message); return false; }
  }
  async function post(e) {
    const data = values(e);
    if (await run('/donations', 'POST', data)) setPage('My activity');
  }

  const card = (i) => {
    const path = `/donations/${i._id}`;
    const own = (i.donor?._id || i.donor) === user.id;
    const got = (i.claimedBy?._id || i.claimedBy) === user.id;
    const open = i.status === 'requested' || i.status === 'claimed';
    const waiting = mine.waiting.some((w) => w._id === i._id);
    const btn = (label, tail, method) => <button onClick={() => run(path + tail, method)}>{label}</button>;
    return (
      <article className="card" key={i._id}>
        <span className={`ss-tag ${i.status}`}>{{ available: 'Available', requested: 'Waiting for acceptance', claimed: 'Accepted', collected: 'Collected' }[i.status]}</span>
        <h3>{i.title}</h3>
        <p>{i.category}, {i.quantity}</p>
        {i.donor?.name && <p><b>{i.donor.name}</b><br /><small>{i.donor.bio}</small></p>}
        <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.location)}`} target="_blank" rel="noreferrer">{i.location}</a></p>
        {own && open && i.claimedBy?.name && <p>Claimed by <b>{i.claimedBy.name}</b></p>}
        {own && i.status === 'available' && btn('Remove', '', 'DELETE')}
        {!own && i.status === 'available' && btn('Claim', '/claim', 'PATCH')}
        {i.status === 'claimed' && (own || got) && btn('Mark collected', '/collected', 'PATCH')}
        {own && i.status === 'requested' && <>{btn('Accept', '/accept', 'PATCH')}{btn('Decline', '/decline', 'PATCH')}</>}
        {i.status === 'claimed' && (own || got) && <button className="active" onClick={() => setChat(i)}>Chat</button>}
        {open && got && btn('Cancel claim', '/unclaim', 'PATCH')}
        {open && !own && !got && (waiting ? btn('Leave waitlist', '/waitlist', 'DELETE') : btn('Join waitlist', '/waitlist', 'POST'))}
        {own && i.status === 'collected' && <button onClick={() => api(path + '/certificate').then(setCert).catch((e) => setError(e.message))}>Certificate</button>}
      </article>
    );
  };
  const list = (rows, empty) => rows.length ? <div className="grid">{rows.map(card)}</div>
    : <div className="ss-empty"><Bowl /><p>{empty}</p><button className="active" onClick={() => setPage(page === 'Browse' ? 'Donate' : 'Browse')}>{page === 'Browse' ? 'Donate something' : 'Browse donations'}</button></div>;
  const tabs = { 'My posts': [mine.posted, 'You have not posted anything yet.'], 'My claims': [mine.claimed, 'No claims yet.'], Waitlist: [mine.waiting, 'You are not waiting for anything.'] };
  const shown = items.filter((i) => (filter === 'All' || i.category === filter) && i.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="ss-app">
      <header className="ss-nav">
        <button className="ss-brand" onClick={home}><Bowl />secondserve</button>
        <nav>{['Browse', 'Drives', 'Donate', 'My activity', 'Profile'].map((p) => <button key={p} className={page === p ? 'on' : ''} onClick={() => { setPage(p); setError(''); }}>{p}</button>)}</nav>
        <Bell />
        <button onClick={logout}>Log out</button>
      </header>
      <main>
        <div className="ss-banner">
          {{
            Browse: <><h1>Hello, <span>{user.name}</span></h1><p>Find surplus food and useful things shared near you.</p></>,
            Drives: <><h1>Collection <span>drives</span></h1><p>Publish a drive or take part in an upcoming one.</p></>,
            Donate: <><h1>Share <span>something</span></h1><p>Post what you can spare so it reaches someone who needs it.</p></>,
            'My activity': <><h1>My <span>activity</span></h1><p>Accept requests, chat and track your pickups.</p></>,
            Profile: <><h1>Your <span>profile</span></h1><p>Keep your details up to date.</p></>
          }[page]}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {page === 'Browse' && <>
          <HomeDrives open={() => setPage('Drives')} />
          <input placeholder="Search donations" aria-label="Search donations" value={q} onChange={(e) => setQ(e.target.value)} />
          {['All', ...CATS].map((c) => <button key={c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>{c}</button>)}
          {list(shown, 'Nothing here yet.')}
        </>}
        {page === 'Donate' && <div className="ss-donate"><form onSubmit={post}>
          <h2>Donate an <span>item</span></h2>
          <input name="title" placeholder="What are you giving?" required />
          <select name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <input name="quantity" placeholder="Quantity" required />
          <input name="location" placeholder="Pickup location" required />
          <label>Repeat<select name="repeat"><option value="none">Just once</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>
          <button className="btn">Post donation</button>
        </form><GiveArt /></div>}
        {page === 'My activity' && <>
          {cert && <div className="card ss-cert"><h2>Certificate of giving</h2><p><b>{cert.donor}</b> donated {cert.quantity} of {cert.item} to <b>{cert.receiver}</b> on {new Date(cert.date).toLocaleDateString('en-IN')}.</p><button onClick={() => setCert(null)}>Close</button></div>}
          <div className="ss-tabs">{Object.entries(tabs).map(([name, [rows]]) => <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>{name} ({rows.length})</button>)}</div>
          {list(...tabs[tab])}
        </>}
        {page === 'Drives' && <Drives me={user.id} setError={setError} />}
        {page === 'Profile' && <Profile setError={setError} onSaved={onSaved} />}
        {chat && <Chat key={chat._id} item={chat} me={user.id} close={() => setChat(null)} />}
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } });
  const [page, setPage] = useState('home');
  const go = (next) => { setPage(next); window.scrollTo(0, 0); };
  const keep = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); };
  if (page === 'home') return <Home go={go} />;
  if (!user) return <Auth back={() => go('home')} onDone={({ token, user }) => { localStorage.setItem('token', token); keep(user); go('app'); }} />;
  return <Dashboard user={user} onSaved={keep} home={() => go('home')} logout={() => { localStorage.clear(); setUser(null); go('home'); }} />;
}
createRoot(document.getElementById('root')).render(<App />);