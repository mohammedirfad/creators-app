# Creators.app API

Standalone Express API backed by MongoDB. The frontend runs separately from this service.

## Local setup

1. Copy `.env.example` to `.env` in this folder.
2. Set `MONGODB_URI` and `JWT_SECRET`. Configure SMTP or Resend for email codes, and Cloudinary for avatar uploads.
3. Install API dependencies from this folder with `npm install`.
4. Start the API with `npm run dev`. On startup, the API updates the email and phone indexes needed for phone-only accounts. To run that index update separately, use `npm run migrate:phone-auth`.

The API listens on port `4000` by default. `GET /api/health` is a health check. In development without an email provider, OTP codes are printed to this server's terminal. Never use that mode in production.

For Render Free, use an HTTPS email API such as Resend because outbound SMTP ports `465` and `587` are blocked on free web services. Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, and `MAIL_FROM` in the Render environment. Verify the sender domain with your email provider before sending codes to users. On a paid Render service, SMTP can be used with the provider's supported settings.

Phone sign-in and sign-up use a development mock while no SMS provider is configured. A new phone number creates an account after the code is verified, then continues to profile setup. The API generates a short-lived code and returns it to the UI with a clear mock warning. Production phone verification remains unavailable until an SMS provider is added.
