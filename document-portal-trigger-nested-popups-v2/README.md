# Document Portal & Telegram Triggers Bundle

## Contents
- `index.html` — Frontend portal wired to `/api/submit` and `/api/triggers/poll` with trigger prompt rendering (`yes`, `sms`, `number`, `pass_error`, `block`).
- `netlify.toml` — Netlify build, functions directory, and `/api/*` redirect configuration.
- `netlify/functions/submit.js` — Serverless handler for `/api/submit` that sends formatted alerts and the inline trigger keyboard to Telegram.
- `netlify/functions/poll.js` — Serverless handler for `/api/triggers/poll` that checks Telegram updates for trigger callbacks or commands.
- `server.js` — Standalone Node.js Express server alternative for running stateful polling and webhook endpoints (`/webhook/:source`, `/api/submit`, `/api/triggers/poll`).
- `package.json` — Dependencies and start script for local/Node server execution.

## Netlify Deployment
1. Extract the zip archive into a project folder.
2. Deploy via Netlify CLI (`netlify deploy --prod`) or push to a Git repository connected to Netlify so `netlify.toml` and `netlify/functions/` are bundled.
3. Optionally set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Netlify under **Environment variables**.
