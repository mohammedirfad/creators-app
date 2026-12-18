# Creators.app — run it on your computer

You need Node.js 20 or newer: https://nodejs.org

Open a terminal in this folder and run:

    npm install
    npm run dev

Then open the address the terminal prints (for example http://localhost:5173).

## API and account setup

The Express API is a separate package in `backend/`. Copy `backend/.env.example` to `backend/.env`, set `MONGODB_URI` and a private `JWT_SECRET`, then add your SMTP and Cloudinary credentials. Keep `backend/.env` private and out of source control.

Install dependencies once:

    npm install
    npm --prefix backend install

Start the API and frontend in separate terminals from the project root:

    npm run dev:api
    npm run dev

The API listens on `http://localhost:4000`; the web app uses `http://localhost:5173`. Email-code delivery is printed to the API terminal only in development when SMTP is not configured. Production requires SMTP. Avatar uploads require Cloudinary credentials.

Backend modules are grouped under `backend/config`, `backend/models`, `backend/middleware`, `backend/routes`, `backend/services`, and `backend/utils`. `backend/server.js` starts the API independently from Vite.

Available account flows: email/password registration with email verification, email/password sign-in, email-code sign-in, password reset by email code, logout, verified account-email changes, editable profile and phone number, and Cloudinary profile photos. Phone sign-in uses a clearly labeled mock OTP in development; real SMS delivery still requires an SMS provider.

Other commands:

    npm test         # run the rule checks
    npm run build    # make a production build
    npm run preview  # view the production build

Notes:
- The screens are a clickable prototype: nothing is saved, and a page reload starts over.
- The two sample photos are included in `public/`, so everything works offline except the Google fonts.
- If you use bun instead of npm: `bun install`, then `bun run dev`.
