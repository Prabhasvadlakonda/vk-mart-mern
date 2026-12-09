# vk-mart-mern

Vegetable Kart MERN stack project — a full-stack vegetable store built with
React, Express and MongoDB.

## Live demo (GitHub Pages)

**https://prabhasvadlakonda.github.io/vk-mart-mern/**

GitHub Pages can only host static files, so this build ships with a local data
layer instead of the Express API:

- The catalogue is bundled from `server/src/seed/data.js`.
- Cart, orders and admin changes are stored in the browser (`localStorage`).
- Admin sign-in: `admin@vkmart.in` / `Admin@123`.
- Every push to `main` rebuilds and redeploys via
  `.github/workflows/deploy-pages.yml` (official GitHub Actions only).

To build the same static bundle locally:

```bash
VITE_STATIC_DATA=true VITE_BASE_PATH=/vk-mart-mern/ npm run build -w client
```

## Run the full MERN app locally

Requires Node 20+ and MongoDB (local or Atlas).

```bash
npm install
npm run dev        # API on :5050, React app on :5173
npm run seed       # seed the catalogue (runs automatically on first boot)
```

Copy `server/.env.example` to `server/.env` and adjust it for your environment.
The real `.env` is git-ignored and must never be committed.

## Deploy the full stack (Netlify + MongoDB Atlas)

`netlify.toml` and `netlify/functions/api.cjs` deploy the React app and the
Express API (as a Netlify Function) from this repository. Set these environment
variables in Netlify:

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas `mongodb+srv://…` connection string |
| `JWT_SECRET` | Long random string |
| `USE_MEMORY_DB` | `false` |

Atlas Network Access must allow `0.0.0.0/0` because Netlify Functions use
dynamic egress IPs.

## Project structure

```
client/            React + Vite storefront and admin dashboard
server/            Express API, Mongoose models, seeding
netlify/functions/ Netlify Function entry (full-stack deployment)
.github/workflows/ GitHub Pages deployment (static demo)
```
