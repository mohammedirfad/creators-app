# Creators App

Creators App is a creator platform with a React frontend and a separate Express API. The app includes account sign-in and registration, email verification, profile setup, creator discovery, and booking flows.

## Tech stack

- Frontend: React, TypeScript, TanStack Start, and Vite
- API: Node.js and Express
- Database: MongoDB with Mongoose
- Email: SMTP or Resend HTTPS API for verification codes and password recovery
- Profile images: Cloudinary

## Requirements

- Node.js 20 or later
- npm
- MongoDB running locally or a MongoDB Atlas connection string
- SMTP credentials or an email API key for email delivery
- Cloudinary credentials for profile image uploads

## Run locally

Install the frontend and API dependencies from the project root:

```powershell
npm install
npm run install:api
```

Create the API environment file by copying the example:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` and set the database, authentication, email, and image upload values. At minimum, configure `MONGODB_URI` and `JWT_SECRET`. For email delivery, use SMTP or set `EMAIL_PROVIDER=resend` with a Resend API key and sender address. Add the Cloudinary values to enable profile photo uploads. Do not commit this file or share its secret values.

Run the API and frontend in separate PowerShell windows from the project root:

```powershell
npm run dev:api
```

```powershell
npm run dev
```

The frontend is served by Vite, usually at `http://localhost:5173`. The API listens on port `4000` by default. The API health endpoint is `http://localhost:4000/api/health`.

For local MongoDB, the example connection string is `mongodb://127.0.0.1:27017/creators_app`. For Atlas, use the connection string from the Atlas dashboard. See [backend/README.md](backend/README.md) for API setup details.

## Environment variables

Backend variables are documented in [`backend/.env.example`](backend/.env.example). Configure them in `backend/.env` for local development and in your hosting provider's environment settings for deployment.

For local development, the frontend accepts `VITE_API_URL` and defaults to `http://localhost:4000`. In production it calls the same-origin `/api` path; [`vercel.json`](vercel.json) forwards those requests to Render so session cookies remain first-party. Update that rewrite if the Render API URL changes. Values with the `VITE_` prefix are included in browser code, so never put passwords, database connection strings, or private API keys in them.

## Deployment

The frontend and API deploy as separate services from this repository:

- Deploy the frontend on Vercel using the repository root.
- Deploy the API on Render using `backend` as the service root directory.
- Host the database on MongoDB Atlas.

Production frontend requests use the same-origin `/api` proxy in `vercel.json`; no `VITE_API_URL` is needed in Vercel. Set the backend environment variables in Render, including `MONGODB_URI`, `JWT_SECRET`, the email provider settings, `MAIL_FROM`, `CLOUDINARY_*`, and `WEB_ORIGIN`. On Render Free use `EMAIL_PROVIDER=resend` with `RESEND_API_KEY`; SMTP on port 587 will time out there. `WEB_ORIGIN` should include the exact Vercel frontend origin. If the Render API URL changes, update the rewrite destination and redeploy.

## Current limitations

- Phone verification is a development mock and does not send SMS messages. Add an SMS provider before enabling real phone verification in production.
- Some discovery and booking screens still use in-memory demo data. That data is not persisted to MongoDB.
