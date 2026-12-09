# vk-mart-mern

Vegetable Kart MERN stack project — a full-stack vegetable store built with
React, Express and MongoDB.

## Live demo

**https://vkmart.com/**

The demo is hosted on **GitHub Pages** (custom domain `vkmart.com`). GitHub
Pages can only serve static files, so the published build ships with a local
data layer instead of the Express API:

- The catalogue is bundled from `server/src/seed/data.js` (33 products,
  5 categories).
- Cart, orders and admin changes are stored in the browser (`localStorage`).
- Search, filters, sorting, checkout, order tracking and the admin dashboard
  all run client-side.
- Admin sign-in: `admin@vkmart.in` / `Admin@123`.
- Every push to `main` rebuilds and redeploys via
  `.github/workflows/deploy-pages.yml`, using only official GitHub Actions.

> GitHub Pages redirects the old
> `https://prabhasvadlakonda.github.io/vk-mart-mern/` URL to the custom domain.

### Custom domain (DNS)

The Pages site is configured with `vkmart.com` (the build writes a `CNAME`
file). The domain must point at GitHub for the site to resolve:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `prabhasvadlakonda.github.io` |
| AAAA (optional) | `@` | `2606:50c0:8000::153` |
| AAAA (optional) | `@` | `2606:50c0:8001::153` |
| AAAA (optional) | `@` | `2606:50c0:8002::153` |
| AAAA (optional) | `@` | `2606:50c0:8003::153` |

After the records propagate, enable **Enforce HTTPS** in
*Repository → Settings → Pages*. If GitHub asks for domain verification, add the
`_github-pages-challenge-prabhasvadlakonda` TXT record shown on that page.

> Changing the apex `A` records also affects anything else on the domain,
> including a mail server pointed at `vkmart.com`. Move email to a dedicated
> mail provider before switching.

### Build the static site locally

```bash
VITE_STATIC_DATA=true VITE_BASE_PATH=/ npm run build -w client
npm run preview -w client
```

`VITE_STATIC_DATA=true` installs the localStorage-backed API adapter
(`client/src/lib/staticBackend.js`); `VITE_BASE_PATH` is the path the site is
served from (`/` for a custom domain, `/vk-mart-mern/` for a plain project
site).

## Run the full MERN app locally

Requires Node 20+ and MongoDB (local or Atlas).

```bash
npm install
npm run dev        # API on :5050, React app on :5173
npm run seed       # seed the catalogue (runs automatically on first boot)
```

Copy `server/.env.example` to `server/.env` and adjust it for your environment.
The real `.env` is git-ignored and must never be committed. With the variable
unset, the client talks to the real Express API, so local development is
unchanged.

## Project structure

```
client/            React + Vite storefront and admin dashboard
server/            Express API, Mongoose models, seeding
.github/workflows/ GitHub Pages deployment (static demo)
netlify/           Earlier Netlify experiment — not used by the live site
```

## Tech stack

- **Client:** React 19, React Router, Vite, Tailwind CSS
- **Server:** Node.js, Express, Mongoose, JWT auth
- **Hosting:** GitHub Pages (static build) + GitHub Actions
