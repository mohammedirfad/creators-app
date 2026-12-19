# Creators.app API

Standalone Express API backed by MongoDB. The frontend runs separately from this service.

## Local setup

1. Copy `.env.example` to `.env` in this folder.
2. Set `MONGODB_URI` and `JWT_SECRET`. Add SMTP credentials to deliver email codes and Cloudinary credentials to enable avatar uploads.
3. Install API dependencies from this folder with `npm install`.
4. If this database already has data, run `npm run migrate:phone-auth` once to update the email and phone indexes for phone-only accounts.
5. Start the API with `npm run dev`.

The API listens on port `4000` by default. `GET /api/health` is a health check. In development without SMTP, OTP codes are printed to this server's terminal. Never use that mode in production.

Phone sign-in and sign-up use a development mock while no SMS provider is configured. A new phone number creates an account after the code is verified, then continues to profile setup. The API generates a short-lived code and returns it to the UI with a clear mock warning. Production phone verification remains unavailable until an SMS provider is added.
