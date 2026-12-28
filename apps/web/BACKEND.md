# Frontend integration

Run from the repository root with pnpm.

- `pnpm --filter web dev` starts the local demo with the account picker.
- `pnpm --filter web dev --mode backend` sends /api/v1 requests through Vite to localhost port 3000. Start the API separately. Use the company code, email and password provisioned in that database. The seed references DEMO001.
- `pnpm --filter web exec node --test tests/backend.test.mjs` checks the contract with simulated responses.
- `pnpm --filter web build --mode backend` builds for a host that serves /api/v1. Set VITE_API_URL to override the API base. Never put credentials in Vite variables.

Integration was checked against Priyanka's 72ca805, Srivalli's 14d580f and Divya's efbb22f. No single backend branch currently supplies all routes. The customer controller needs server-side authorization before use with real data. Missing lookup routes fall back to manual IDs or codes on HTTP 404. Sign-out clears browser state even if the server lacks logout. Company, tax, currency and rate services still need backend implementation. The five accounting and product screens from master use local example data.
