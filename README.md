# Codmaal AI

[Ku bilow halkan](START-HERE.md) · [Project structure](docs/STRUCTURE.md)

**Codkaaga ku maamul ganacsigaaga.** The React Native phone app serves merchants. The ReactJS website is a private platform admin console. Both use the same Node.js API. Administrators provision mobile accounts from Users.

## Start on Windows

Use Node.js 22.14+ and npm in the Codmaal directory.

~~~powershell
npm install
npm run setup:admin
npm test
npm run check
node scripts/install-voice.mjs
npm run dev
~~~

Before starting the server, supply MONGODB_URI in backend/.env. The admin setup command preserves a configured key and creates a random one when missing. A local key was already generated for this working copy. For disposable development only, explicitly set ALLOW_MEMORY=true with the URI blank. Data in that mode disappears on restart. Production refuses memory storage.

- Open http://localhost:5173 locally. Set CODMAAL_SETUP_USERNAME and CODMAAL_SETUP_PASSWORD in your shell, run npm run setup:admin, then clear both variables and restart the backend.
- Set frontend/.env from frontend/.env.example. EXPO_PUBLIC_API_URL must include /api and point to this same API. A phone cannot reach the PC through its own localhost. For development on a trusted network use the PC address and set HOST to that interface on the backend. Use HTTPS for real data.
- Run npm run mobile from a second terminal. Use a compatible Expo SDK 58 development build. For dependency compatibility run npx expo install --check from frontend after installation.
- Select Baro or Ku shaqee and sign in with the account created by the administrator.
- Save `OPENROUTER_API_KEY` in `backend/.env` and restart the API. OpenRouter interprets business commands and reads receipt images. Hosted deployments can supply the key through their secret manager.
- The Windows installer downloads the Somali STT and TTS models. The backend advertises their availability at `/api/health`. MMS-TTS Somali is licensed for noncommercial use.
- npm run build produces the admin console. npm run build:mobile exports native bundles, not signed store binaries. npm start runs the backend and serves the built admin console.

## Available workflows

**Platform administrator** — overview, business search and export, plan assignment, suspend/reactivate, monthly AI cap, usage counters, tenant announcements, support tickets, provider configuration, audit history. Subscription labels do not charge a customer.

**Merchant app** — Somali literacy lessons, voice-assisted daily sales register, corrections and spoken totals. The mobile register is independent of the legacy accounting ledger.

**Development and limits** — see [testing](docs/TESTING.md), [release status](docs/STATUS.md), [security](docs/SECURITY.md), [deployment](docs/DEPLOYMENT.md), [API](docs/API.md) and [project plan](docs/PROJECT-PLAN.md). The historical demo folder is excluded from the distribution. Do not enter private information in it.


An isolated demo of a shop transaction is available with npm run demo even before npm install. It prints example results and never connects to a live database.
