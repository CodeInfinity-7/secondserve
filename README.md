# SecondServe
Donate food, clothes, books and other items so they reach people who need them instead of being thrown away.

## Features
Sign up and log in, post a donation, browse and filter by category, claim an item, remove your own post.

## Technologies
MongoDB (Mongoose), Express, React (Vite), Node.js 20.6+, JWT, bcrypt.

## Architecture
`client/` React app → `/api` (Vite proxy) → `server/` Express routes → Mongoose models → MongoDB.

## Setup and run
1. Start MongoDB locally, or use an Atlas connection string.
2. `cd server && npm install`, copy `.env.example` to `.env`, then `npm run dev`.
3. In a second terminal: `cd client && npm install && npm run dev`.
4. Tests (with the server running): `cd server && npm test`.

## Known limitations
No image upload, map, pagination or password reset. Contact between donor and claimer is not built. The token is kept in localStorage. Local development setup only.

## Screenshots
_Add after running._

## AI development experience (Code0)
_Fill in 3 to 5 tasks you actually did with Code0._

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
