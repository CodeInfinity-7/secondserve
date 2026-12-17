# SecondServe

Surplus food and useful things often get thrown away while people nearby need them. SecondServe lets restaurants, families and individuals post donations, and lets NGOs, volunteers and others claim and collect them.

**Live demo:** https://secondserve-ewat.onrender.com/

## Features
- Sign up and log in (donor or NGO), password reset by emailed code, editable profile with photo
- Post a donation (Food, Clothes, Books, Other), one-off, daily or weekly; browse, search and filter
- Claim an item; the donor accepts or declines; cancel a claim; waitlist with automatic promotion
- Chat between donor and claimer after acceptance, and in-app notifications
- Mark as collected (a repeating post creates the next one) and view a certificate of giving
- Publish and remove collection drives

The API also supports editing a post, expiry time, diet and allergen details, and location-radius search. These have no screen in the UI yet.

## Technologies
MongoDB (Mongoose), Express 5, React 18 (Vite), Node.js, JWT, bcrypt, Leaflet with OpenStreetMap, Brevo email API.

## Architecture
```
client/   React app (Home.jsx landing page, main.jsx screens, api.js requests)
server/   Express API
  routes/   auth, donations, drives, notifications
  models/   User, Donation, Notification (Drive is in routes/drives.js)
  auth.js   JWT check
  test/     API tests
```
In development Vite proxies `/api` to port 5000. In production Express serves the built React app from `client/dist`.

## Setup and run
Needs Node.js 20.6 or later and MongoDB (local or Atlas).

Create `server/.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/secondserve
JWT_SECRET=a-long-random-string
PORT=5000
# Only for password reset emails
BREVO_API_KEY=
MAIL_FROM=
# Only for npm run seed
SEED_EMAIL=
SEED_PASSWORD=
```

Then:
```
cd server && npm install && npm run dev
cd client && npm install && npm run dev    # second terminal
```
`npm run seed` (in `server`) adds sample donations. The business names in it are made-up demo data. It also removes accounts ending in `@demo.com` and their posts.

## Testing
With the server running against a **test** database: `cd server && npm test`. Five tests cover login and registration validation, ownership, the claim, waitlist and collection flow, and drives.

## Deployment (Render)
- Build: `cd client && npm install && npm run build && cd ../server && npm install`
- Start: `node server/index.js`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `BREVO_API_KEY`, `MAIL_FROM`

## Known limitations
- No image upload for donations, pagination controls or admin screen
- The login token is kept in localStorage
- No rate limiting on login or registration
- Chat and notifications refresh by polling, not live sockets
- The landing page map and sample cards are illustrations, not live data

## Image credits
Landing page photos are loaded from [Unsplash](https://unsplash.com). Map data © OpenStreetMap contributors.

## Screenshots
![Home page](screenshots/home.png)
![Browse page](screenshots/browse.png)
![drive form](screenshots/drive.png)
![My activity](screenshots/myactivity.png)
![login](screenshots/login.png)

## AI development experience (Code0)
Add 3–5 activities you personally completed with Code0, including what you independently verified.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
