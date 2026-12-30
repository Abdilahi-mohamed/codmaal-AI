# Deployment

## Render: one service for API and admin

The root [render.yaml](../render.yaml) Blueprint builds the admin panel and runs the API from the repository root. The API serves the built admin panel at `/`, and Render assigns the service an HTTPS URL; a custom domain is optional.

1. Push this repository to GitHub and create a Render **Blueprint** from it. Keep the service name `codmaal-ai` unless Render reports a conflict.
2. Render will prompt for `MONGODB_URI` and `OPENROUTER_API_KEY`. Enter both in Render's environment settings. The Blueprint generates a separate `PLATFORM_ADMIN_TOKEN` and configures production mode, the public bind address, and `/api/health`.
3. Deploy. Open the service URL for the admin panel and `/api/health` for the health check. Retrieve `PLATFORM_ADMIN_TOKEN` from the Render environment settings to sign in.
4. `frontend/.env` is prefilled with `https://codmaal-ai.onrender.com/api`, based on the Blueprint service name. If Render assigns a different hostname, update it to the exact service URL followed by `/api`, then run `npm run build:mobile` when you are ready to export the app.

The Blueprint uses Render's free web-service plan. Review the current plan limits before using it with live customers; free services may sleep while idle. Production data remains in MongoDB Atlas, not the service filesystem. Use a dedicated Atlas database and scoped database user, restrict network access appropriately, test backups/restores, and keep production separate from staging.

## Before accepting customers

Run `npm ci`, `npm test`, `npm run check`, and `npm run build` from the repository root. Test OpenRouter with a text command and a receipt on the target server. The local model installer targets Windows. The Render Blueprint deploys text and receipt processing. It advertises speech as unavailable.

Check an isolated test business, voice review, cancellation, role access, support ticket, and suspension. Verify app permissions, speech, physical-device camera, and printing. Use your own Android and Apple signing identities for release builds. Monitor errors and version conflicts before admitting customers.
