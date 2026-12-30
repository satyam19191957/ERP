# Frontend integration

Run from the repository root with pnpm.

- `pnpm --filter web dev` starts the local demo with the account picker.
- `pnpm --filter web dev --mode backend` sends /api/v1 requests through Vite to localhost port 3000. Start the API separately. Use the company code, email and password provisioned in that database. The seed references DEMO001.
- `pnpm --filter web exec node --test tests/backend.test.mjs` checks the contract with simulated responses.
- `pnpm --filter web build --mode backend` builds for a host that serves /api/v1. Set VITE_API_URL to override the API base. Never put credentials in Vite variables.

Integration was checked against Priyanka's 7093c78, Srivalli's 14d580f and Divya's 003da7c. No single backend branch currently supplies all routes. The customer controller needs server-side authorization before use with real data. Missing lookup routes fall back to manual IDs or codes on HTTP 404. Sign-out clears browser state even if the server lacks logout. Company, tax, currency and rate services still need backend implementation. The five accounting and product screens from master use local example data.

## Local vendor integration check

Start Docker Desktop and run these from the project root with the current vendor-only API.

```sh
pnpm --filter api exec prisma generate --config prisma7.config.ts
pnpm --filter api build
pnpm --filter web exec node tests/vendor.integration.mjs
```

The test starts a temporary PostgreSQL 16 container on localhost, loads the vendor migration and synthetic fixtures, and calls Nest through the frontend API client. It stops the container on exit. This check covers vendor persistence and validation. The vendor-only API does not exercise authentication. Repeat the role checks after the backend branches merge.

## Authentication integration check

On 2026-12-29 the frontend passed a browser check against the authentication branch at `51196e8` using Vite, Chrome, Nest and a temporary PostgreSQL 16 container. The test used the branch migrations and role seed, a temporary DEMO001 company and synthetic users. No shared accounts or database were used.

To repeat against a provisioned test API, run backend mode and use its company code and test accounts. Check that a wrong password displays the API error, and that a successful login shows the correct name, company and role. Check the protected `GET /api/v1/auth/test-finance` route with the signed-in account.

| Role | Expected finance response |
| --- | --- |
| Administrator, Accountant | 200 |
| Buyer, Sales, Auditor | 403 |

The browser test also replaced the temporary Accountant access token with an invalid placeholder before reload. The API returned 401, the frontend refreshed once using the HttpOnly cookie, and the workspace reopened. After each sign-out the login form reappeared, the local access token was absent and no active refresh token remained in the test database. A failed remote logout still clears local state.

This check covers the authentication branch in isolation. Verify the actual customer and vendor permissions separately when the combined API is available.

## Password recovery and branch checks

Use backend mode for `/forgot-password`. It posts the company code and email to `/api/v1/auth/forgot-password`. The reset page accepts `/reset-password#token=<token>` or a token query parameter. It posts the token and new password to `/api/v1/auth/reset-password`. Passwords must be at least 12 characters long. The authentication controller returns only a generic acknowledgment. The backend still needs a delivery mechanism for the reset link. Keep tokens out of logs and API responses.

The payment term dropdowns use `GET /api/v1/payment-terms` and submit the selected term ID. On an empty database Divya's SQL script seeded Net 15 and Due on Receipt. Its Net 30 update assumes a row with a specific ID already exists. Ask the backend team to seed Net 30 by code before relying on it.

The branch checks ran separately against a disposable PostgreSQL database with synthetic fixtures. The protected vendor controller allowed Buyer to create and update and returned 403 for the same requests from Sales and Auditor. All three could read. The authentication branch alone does not provide these business endpoints.
