# KEVINNHUB D'CIRCLES — starter project

This is a deployable React + Vite starter for the KEVINNHUB D'CIRCLES trading workspace.

## Included now
- Responsive dark dashboard
- Public Deriv tick stream for one selected volatility market at a time
- Session digit-frequency circles (0–9), sample size, hot/cold digit and recent digit stream
- Market selector and basic volatility-market scanner view
- Bot file upload/library UI (XML, JSON, JS and TXT); metadata is stored in browser localStorage
- Indicator catalogue with selectable built-in names and custom indicator labels
- Basic strategy configuration and activity journal
- Safety-first placeholder for Deriv account authorization

## Important limitations
This is an initial front-end starter, not a completed automated trading platform.
- Uploading a bot does **not** parse, validate, or execute the bot.
- The indicator page is a catalogue/selection UI; indicator calculations and chart overlays are not implemented yet.
- The scanner currently subscribes to the selected market only, not all markets simultaneously.
- Real-money trading is disabled. Do not add a live trading button until OAuth, server-side token handling, contract validation, risk limits, and user approvals are implemented and tested.
- Digit frequencies describe the collected sample; they do not predict the next tick or guarantee profitable trades.
- The public market WebSocket uses Deriv's public demo app ID for market data. Register your own Deriv application before production use.

## Run locally
Install Node.js 20 or newer, then:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Deploy to your Vercel account without GitHub
1. Install Node.js on a computer.
2. Extract this ZIP.
3. Open a terminal in the extracted `kevinnhub-dcircles` folder.
4. Run `npm install`.
5. Install Vercel CLI: `npm install -g vercel`.
6. Run `vercel` and follow the prompts to sign in to your Vercel account and create a project.
7. For a production deployment, run `vercel --prod`.

Vercel CLI documentation: https://vercel.com/docs/cli

## Deriv OAuth setup required
Register an OAuth 2.0 application in the Deriv API dashboard. Set the exact production callback URL and required scopes. The current app intentionally does not collect passwords or API tokens. OAuth 2.0 requires a secure authorization-code flow with PKCE and a server-side code exchange. Implement this in a protected backend/serverless function before connecting user accounts.

Official guide: https://developers.deriv.com/docs/intro/oauth/

## Next development milestones
1. Add backend API routes for Deriv OAuth 2.0 + PKCE and secure token storage.
2. Add charting and real indicator calculations with timeframe/market compatibility checks.
3. Build a safe XML parser/validator and bot execution adapter; never execute uploaded JavaScript directly in the page.
4. Add virtual trading/backtesting and a risk-control engine.
5. Add multi-market subscriptions, scanner signals, trade journal persistence, and user settings.
