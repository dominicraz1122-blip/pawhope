# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Donation transaction records

The Vercel API creates the `donation_transactions` MySQL table automatically. Configure these environment variables in the deployment and in a local API environment:

- `DB_HOST`, `DB_PORT` (optional; defaults to `3306`), `DB_USER`, `DB_PASSWORD`, and `DB_NAME`
- `XENDIT_SECRET_KEY` for creating GCash payments
- `XENDIT_WEBHOOK_TOKEN` matching the callback verification token configured in Xendit
- `APP_BASE_URL` set to the deployed site URL, such as `https://pawhope.vercel.app`

Configure the Xendit payment event callback to `https://<your-domain>/api/webhook`. A transaction starts as `PENDING`; only Xendit's authenticated `payment.capture` event marks it `PAID` and assigns its receipt number. The receipt page displays the amount and receipt number without exposing donor contact information. The database server must allow connections from the deployed API.

## Testing GCash locally

The API routes are Vercel serverless functions, so plain `npm run dev` only runs the Vite frontend and cannot create payments. Install the Vercel CLI (`npm install --global vercel`), then run `npm run dev:vercel` from this project directory. Link the project and provide the environment variables above when prompted. Use an Xendit test-mode secret key first, and activate GCash for the Xendit account; live payments require a verified account and live-mode key. GCash accepts PHP 1 to PHP 100,000 per payment.
