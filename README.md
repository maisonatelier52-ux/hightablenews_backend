# HighTableNews Backend API

Production-ready Node.js + Express + MongoDB backend powering the HighTableNews CMS: admin panel, page builders, media library, and the public news website.

## Tech Stack
- Node.js / Express.js
- MongoDB + Mongoose
- JWT authentication (Admin + optional reader auth)
- Cloudinary (media storage) + Multer + Sharp (WEBP conversion, compression under 100KB)
- REST API, modular MVC structure

## Getting started

```bash
cd backend
npm install
cp .env.example .env   # then fill in real values
npm run seed            # creates the first admin user from SEED_ADMIN_* in .env
npm run dev              # nodemon, http://localhost:5000
```

## Environment variables (`.env`)

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `MONGO_URI` | MongoDB connection string (Atlas in production) |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `CORS_ORIGINS` | Comma-separated list of allowed frontend origins (admin panel + user site) |
| `SEED_ADMIN_NAME` / `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Used only by `npm run seed` |

## API overview

All responses follow: `{ "success": boolean, "message": string, "data": any }`

### Auth
- `POST /api/auth/login` — admin login → `{ token, admin }`
- `GET /api/auth/me` — current admin (Bearer token)
- `POST /api/auth/register` — create another admin (Bearer token, admin-only)
- `PUT /api/auth/change-password`
- `POST /api/users/register` / `POST /api/users/login` — optional reader auth

### Public (no auth)
- `GET /api/articles` `?category=&author=&search=&page=&limit=`
- `GET /api/articles/:slug`
- `GET /api/categories`
- `GET /api/categories/:slug`
- `GET /api/categories/:slug/articles`
- `GET /api/authors`
- `GET /api/authors/:slug`
- `GET /api/header` / `GET /api/footer` / `GET /api/homepage`
- `GET /api/category-page-config` / `GET /api/article-detail-page-config` / `GET /api/author-page-config`
- `GET /api/pages/:slug`
- `GET /api/settings`

### Admin (Bearer token required, `Authorization: Bearer <token>`)
- Full CRUD: `/api/admin/articles`, `/api/admin/categories`, `/api/admin/authors`, `/api/admin/pages`
- Media: `GET/POST /api/admin/media`, `POST /api/admin/media/upload` (multipart `files`), `DELETE /api/admin/media/:id`
- Page builders (GET current config + PUT to save): `/api/admin/header`, `/api/admin/footer`, `/api/admin/homepage`, `/api/admin/category-page-config`, `/api/admin/article-detail-page-config`, `/api/admin/author-page-config`
- Settings: `GET/PUT /api/admin/settings`

## Deployment on Render
1. Push this `backend/` folder to its own GitHub repo (or as a subfolder with a Render "Root Directory" set to `backend`).
2. Create a new Render **Web Service**, build command `npm install`, start command `npm start`.
3. Add all `.env` variables in the Render dashboard's Environment tab.
4. Set `CORS_ORIGINS` to your deployed admin-panel and user-site URLs.
5. Run `npm run seed` once (via Render Shell) to create the first admin login.
