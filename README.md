# SecondServe

Surplus food and useful items are often thrown away while people nearby need them. SecondServe lets restaurants, families, and individuals post donations, and lets NGOs, volunteers, and others claim and collect them.

**Live demo:** https://secondserve-ewat.onrender.com/

## Features

- Sign up and log in as a donor or NGO; reset passwords by emailed code; edit profiles and add a profile photo
- Post food, clothes, books, or other items as one-off, daily, or weekly donations
- Browse, search, and filter donations
- Claim an item; donors can accept or decline; claimers can cancel; waitlisted users are promoted automatically
- Chat after a claim is accepted and receive in-app notifications
- Mark donations as collected; repeating posts create the next donation
- View a certificate of giving
- Publish and remove collection drives

The API also supports editing posts, setting expiry times, adding diet and allergen details, and searching by location radius. These features do not yet have screens in the UI.

## Technologies

MongoDB with Mongoose, Express 5, React 18 with Vite, Node.js, JWT, bcrypt, Leaflet, OpenStreetMap, and the Brevo email API.

## Architecture

```text
client/   React app (Home.jsx landing page, main.jsx screens, api.js requests)
server/   Express API
  routes/   auth, donations, drives, notifications
  models/   User, Donation, Notification (Drive is in routes/drives.js)
  auth.js   JWT check
  test/     API tests
```

During development, Vite proxies `/api` requests to port 5000. In production, Express serves the built React app from `client/dist`.

## Setup and run

Requirements: Node.js 20.6 or later and MongoDB, either local or Atlas.

Create `server/.env`:

```env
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

Install dependencies and start the server:

```bash
cd server
npm install
npm run dev
```

In a second terminal, install dependencies and start the client:

```bash
cd client
npm install
npm run dev
```

`npm run seed` (from `server`) adds sample donations. The business names in the seed data are fictional. The seed script also removes accounts ending in `@demo.com` and their posts.

## Testing

With the server running against a **test database**, run:

```bash
cd server
npm test
```

The tests cover login and registration validation, ownership, donation claims, waitlist promotion, collection, and drives.

## Deployment on Render

- **Build command:** `cd client && npm install && npm run build && cd ../server && npm install`
- **Start command:** `node server/index.js`
- **Environment variables:** `MONGO_URI`, `JWT_SECRET`, `BREVO_API_KEY`, `MAIL_FROM`

## Known limitations

- Donations do not support image uploads; there are no pagination controls or admin screen
- Login tokens are stored in `localStorage`
- Login and registration are not rate limited
- Chat and notifications refresh by polling rather than live sockets
- The landing page map and sample cards are illustrations, not live data

## Image credits

Landing page photos are loaded from [Unsplash](https://unsplash.com). Map data © OpenStreetMap contributors.

## Screenshots

![Home page](screenshots/home.png)
![Browse page](screenshots/browse.png)
![Drive form](screenshots/drive.png)
![My activity](screenshots/myactivity.png)
![Login](screenshots/login.png)

## AI development experience (Code0)

The entries below are examples. Keep only the activities you actually used Code0 for, and make sure the verification and outcome match what you did.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| API validation | Helped me review authentication and donation inputs and consider invalid cases. | I checked how the API responded to invalid and valid inputs. | Improved validation and error handling for requests. |
| Donation claims and waitlist | Helped me reason through claim, cancellation, and waitlist-promotion flows. | I reviewed the route logic and checked the claim scenarios in the API tests. | Made the claim workflow easier to review and test. |
| Automated tests | Helped me identify test cases for validation and donation workflows. | I reviewed the test cases and ran them against a test database. | Added repeatable checks for key API behaviors. |
