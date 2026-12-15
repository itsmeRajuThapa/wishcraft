# WishCraft backend

Node 20+, Express, MongoDB (Mongoose), Firebase Admin, Cloudinary.

```bash
cp .env.example .env     # fill in values
npm install
npm run seed             # upserts the 6 birthday templates
npm run dev
npm test
```
- MongoDB must be a replica set (Atlas is) because publishing uses a transaction.
- Deploy on Render: build `npm install`, start `npm start`, add the env vars from `.env.example`, health check `/health`.
- API reference: `docs/API.md`.
