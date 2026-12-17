import { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const img = (id, w = 1000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${w}`;

const roles = [
  { id: 'Restaurants', title: 'Restaurants, hotels and caterers', photo: '1593113616828-6f22bca04804',
    text: 'Had food left after service or an event? Post it before it goes to waste.',
    list: ['Say what the food is and how many it can feed', 'Mention when it was cooked', 'Give the pickup address and closing time'],
    action: 'Post leftover food' },
  { id: 'NGOs', title: 'NGOs, shelters and volunteer groups', photo: '1593113598332-cd288d649433',
    text: 'See what is available near you and claim it, then send your team to collect.',
    list: ['Check the list for new food posts', 'Claim an item so no one else travels for it', 'Bring clean containers and collect quickly'],
    action: 'Find food to collect' },
  { id: 'Donors', title: 'Families and individual donors', photo: '1608686207856-001b95cf60ca',
    text: 'Function at home, extra groceries, clothes or school books? You can give them too.',
    list: ['Post what you are ready to donate', 'Add the quantity and pickup area', 'Hand it over when it is claimed'],
    action: 'Offer a donation' }
];
const faqs = [
  ['Who can collect food?', 'NGOs, shelters, volunteer groups and anyone in need can create an account and claim available items.'],
  ['Can a restaurant post every day?', 'Yes. Make a new post each time you have surplus, with that day’s quantity and time.'],
  ['What food should not be posted?', 'Anything spoiled, partly eaten from plates, expired, or left unrefrigerated for long.'],
  ['Is there any charge?', 'No. The app has no payments.'],
  ['Who arranges transport?', 'The person or group that claims the item arranges the pickup.'],
  ['Can two groups claim the same food?', 'No. The first claim marks it as taken.']
];

const P = { kids: '1488521787991-ed7bbaae773c', cans: '1599059813005-11265ba4b4ce', pack: '1593113616828-6f22bca04804', truck: '1593113598332-cd288d649433', bags: '1608686207856-001b95cf60ca', hands: '1776057441567-ac16f7b9dd6f' };

const ICONS = { Restaurants: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-4 6-3 10h3', NGOs: 'M3 21V9l9-6 9 6v12zM9 21v-6h6v6', Donors: 'M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', Map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15', FAQ: 'M4 4h16v12H9l-5 4z' };
const Icon = ({ d }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const HUB = [17.385, 78.487];
const TOWNS = [['Nizamabad', 18.672, 78.094, 'Food'], ['Karimnagar', 18.438, 79.128, 'Clothes'], ['Warangal', 17.969, 79.594, 'Books'], ['Khammam', 17.247, 80.151, 'Food'], ['Nalgonda', 17.054, 79.267, 'Clothes'], ['Mahbubnagar', 16.737, 77.986, 'Food'], ['Adilabad', 19.664, 78.532, 'Clothes']];

export default function Home({ go }) {
  const [kg, setKg] = useState(10);
  const [menu, setMenu] = useState(false);
  const share = () => window.open(`https://wa.me/?text=${encodeURIComponent('Have spare food? Share it on SecondServe: ' + location.origin)}`, '_blank');
  const photo = (k) => ({ backgroundImage: `linear-gradient(#0000 40%,#000d),url(${img(P[k], 500)})` });
  useEffect(() => {
    const map = L.map('map', { scrollWheelZoom: false }).fitBounds(TOWNS.map((t) => [t[1], t[2]]), { padding: [50, 50] });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
    const movers = TOWNS.map(([name, lat, lng, kind]) => {
      L.polyline([HUB, [lat, lng]], { className: 'route' }).addTo(map);
      L.circleMarker([lat, lng], { radius: 7, color: '#8a6fd1', fillOpacity: 1 }).addTo(map).bindTooltip(name, { permanent: true, direction: 'top' });
      return { lat, lng, marker: L.marker(HUB, { icon: L.divIcon({ className: `parcel ${kind}`, html: kind, iconSize: [58, 22] }) }).addTo(map) };
    });
    L.circleMarker(HUB, { radius: 13, color: '#f4a7b9', fillOpacity: 1 }).addTo(map).bindTooltip('Collection hub', { permanent: true, direction: 'bottom' });
    let frame;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => {
      movers.forEach((m, i) => { const t = still ? 0.6 : (now / 4000 + i / movers.length) % 1; m.marker.setLatLng([HUB[0] + (m.lat - HUB[0]) * t, HUB[1] + (m.lng - HUB[1]) * t]); });
      if (!still) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); map.remove(); };
  }, []);
  const jump = (id) => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
  const links = roles.map((r) => r.id).concat('Map', 'FAQ');

  return (
    <div className="site">
      <nav className="pillnav">
        <b><Icon d="M3 12h18a9 9 0 0 1-18 0zM8 22h8M12 9S8 6.800 8 4.500a2 2 0 0 1 4-.500 2 2 0 0 1 4 .500C16 6.800 12 9 12 9z" />secondserve</b>
        <span id="menu" className={menu ? 'links open' : 'links'}>{links.map((n) => <button key={n} onClick={() => { setMenu(false); jump(n); }}><Icon d={ICONS[n]} />{n}</button>)}</span>
        <span><button onClick={() => go('login')}>Log in</button><button className="start" onClick={() => go('login')}>Get started</button><button className="menu" aria-label="Menu" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}><Icon d={menu ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></button></span>
        <em aria-hidden="true"><Icon d="M2 7h11v9H2zM13 10h5l3 3v3h-8M6 18a1.5 1.5 0 1 0 .1 0M17 18a1.5 1.5 0 1 0 .1 0" /></em>
      </nav>

      <header className="grid-hero">
        {[['a', 'Veg meals', '25 plates, pickup by 9 pm'], ['b', 'School books', '8 books, ready today']].map(([c, t, d]) => <div className={`float ${c}`} key={c}><small>Sample post</small><b>{t}</b><span>{d}</span></div>)}
        <div className="float tag c">Restaurant</div><div className="float tag d">NGO volunteer</div>
        <h1>Good food.<br />Shared in time.<br /><span>From kitchens to people</span></h1>
        <p>Restaurants, families and NGOs working together so surplus food and useful things reach people.</p>
        <button onClick={() => go('app')}>See donations</button>
        <button className="dark-btn" onClick={() => go('login')}>Get started</button>
      </header>

      <section className="fan">
        <div className="reel"><div className="track">{[0, 1].map((copy) => ['cans', 'truck', 'kids', 'bags', 'hands', 'pack'].map((k) => <figure key={copy + k} aria-hidden={copy === 1}><img src={img(P[k], 500)} alt="" /></figure>))}</div></div>
        <h2>Food has a second chance here</h2>
        <p>One post can turn leftover food from a kitchen or a function into a meal.</p>
      </section>
      <section className="process"><h2>Donating takes just a few minutes</h2>
        <div className="path">
          <svg viewBox="0 0 900 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150C70 180 100 160 150 150S330 40 450 45S620 190 750 90S860 40 900 30" /></svg>
          {[['Post it', 'Tell us what you have, how much and where.'], ['Get claimed', 'An NGO or neighbour reserves it.'], ['Hand it over', 'They collect it and it reaches people.']].map(([t, d], n) => <article key={t}><span>{n + 1}</span><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>
      <section className="phones" aria-label="App preview with sample data">
        <div className="device left"><i /><small>Sample chat</small><h3>Pickup chat</h3>
          <p>We have 25 veg meals ready.</p><p className="me">Our volunteer can come at 8.</p><p>Great, use the back gate.</p><p className="me">On the way.</p></div>
        <div className="device main"><i /><small>Sample data</small><h3>Nearby donations</h3>
          {[['cans', 'Veg meals', '25 plates'], ['bags', 'Grocery kits', '10 bags'], ['pack', 'Packed lunch', '15 boxes']].map(([k, t, q]) => <article key={t}><img src={img(P[k], 400)} alt="" /><span><b>{t}</b><br />{q}</span><button onClick={() => go('app')}>Claim</button></article>)}</div>
        <div className="device right"><i /><small>Sample summary</small><h3>This week</h3>
          <div className="total">Meals shared<strong>120</strong></div>
          {[['Restaurant', '70'], ['Families', '30'], ['Events', '20']].map(([t, n]) => <p className="line" key={t}>{t}<b>{n}</b></p>)}</div>
      </section>



      {roles.map((r) => (
        <section id={r.id} className="role" key={r.id}>
          <img src={img(r.photo)} alt="" loading="lazy" />
          <div>
            <h2>{r.title}</h2><p>{r.text}</p>
            <ul>{r.list.map((t) => <li key={t}>{t}</li>)}</ul>
            <button className="give" onClick={() => go(r.id === 'NGOs' ? 'app' : 'login')}>{r.action}</button>
          </div>
        </section>
      ))}

      <section className="calc">
        <div><h2>How many people can your food serve?</h2>
          <label>Cooked food: <b>{kg} kg</b><input type="range" min="1" max="100" value={kg} onChange={(e) => setKg(+e.target.value)} /></label>
          <small>Rough estimate at 400 g per plate.</small></div>
        <output><strong>{Math.floor(kg / 0.4)}</strong>plates<button className="dark-btn" onClick={() => go('login')}>Donate this food</button></output>
      </section>

      <section className="help"><h2>More ways to help</h2>
        <div>{[['lime', 'Volunteer driver', 'Collect claimed food for groups without transport.'], ['forest', 'Run a collection drive', 'Gather books and clothes in your college, office or street.'], ['mist', 'Spread the word', 'Tell a nearby restaurant or function hall about us.']].map(([c, t, d]) => <article className={`tile ${c}`} key={t}><h3>{t}</h3><p>{d}</p><button onClick={t === 'Spread the word' ? share : () => go('login')}>{t === 'Spread the word' ? 'Share' : 'Join'}</button></article>)}</div>
      </section>

      <section className="safety">
        <h2>Before food changes hands</h2>
        <dl>
          <dt>Donor</dt><dd>Pack food covered, label the cooking time and mention allergens such as nuts or milk.</dd>
          <dt>Collector</dt><dd>Check smell and appearance, carry it covered and serve it soon.</dd>
          <dt>Both</dt><dd>If there is any doubt about the food, do not serve it.</dd>
        </dl>
      </section>

      <section id="Map" aria-label="Donation routes from one hub"><div id="map" /><small>Illustrative routes, not live deliveries.</small></section>


      <section id="FAQ" className="faq"><h2>Common questions</h2>
        <div>{faqs.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>

      <footer>
        <div><b>SecondServe</b><p>Connecting surplus food and useful goods with people who need them.</p></div>
        <div>{links.map((n) => <button key={n} onClick={() => jump(n)}>{n}</button>)}</div>
        <small>Photos from Unsplash, shown for illustration.</small>
      </footer>
    </div>
  );
}