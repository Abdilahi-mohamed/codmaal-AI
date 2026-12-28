# Codmaal AI

[Ku bilow halkan](START-HERE.md) · [Project structure](docs/STRUCTURE.md)

**Codkaaga ku maamul ganacsigaaga.** The React Native phone app serves merchants. The ReactJS website is a private platform admin console. Both use the same Node.js API. The web build contains no merchant registration, shop dashboard or transaction screens.

## Start on Windows

Use Node.js 22.14+ and npm in the Codmaal directory.

~~~powershell
npm install
npm run setup:admin
npm test
npm run check
npm run dev
~~~

Before starting the server, supply MONGODB_URI in backend/.env. The admin setup command preserves a configured key and creates a random one when missing. A local key was already generated for this working copy. For disposable development only, explicitly set ALLOW_MEMORY=true with the URI blank. Data in that mode disappears on restart. Production refuses memory storage.

- Open http://localhost:5173 and enter PLATFORM_ADMIN_TOKEN from backend/.env. Keep this key private. It stays in memory in the web session. Sign out when finished. The console has no public sign-up.
- Set frontend/.env from frontend/.env.example. EXPO_PUBLIC_API_URL must include /api and point to this same API. A phone cannot reach the PC through its own localhost. For development on a trusted network use the PC address and set HOST to that interface on the backend. Use HTTPS for real data.
- Run npm run mobile from a second terminal. Use a compatible Expo SDK 54 development build. For dependency compatibility run npx expo install --check from frontend after installation.
- Create a merchant account on the phone. Pull down to refresh. Choose Settings to change branches or send a support request. Management of shop employees is in Team on the phone.
- Run npm run connect:ai and open the printed OpenRouter authorization link on the same computer. The local callback exchanges the authorization code and stores the key only in backend/.env. Restart the API. Alternatively provision the key in the backend host's secret manager. Never put it in VITE_* or EXPO_PUBLIC_*.
- Set optional speech and image models separately. Configure a compatible tool-calling chat model if the free router cannot select one. Audio, vision and text providers may incur costs. A configured provider needs a live test.
- npm run build produces the admin console. npm run build:mobile exports native bundles, not signed store binaries. npm start runs the backend and serves the built admin console.

## Available workflows

**Platform administrator** — overview, business search and export, plan assignment, suspend/reactivate, monthly AI cap, usage counters, tenant announcements, support tickets, provider configuration, audit history. Subscription labels do not charge a customer.

**Merchant app** — guided account setup, Somali help, large voice controls, simple and professional modes, voice and text commands, playback, review and corrections. POS cart, barcode lookup, inventory edits, adjustments, transfers, suppliers, purchases, customer credit, partial payments, reversals, expenses, receipt vision, statements, date ranges, journal, alerts, CSV and printable PDF output. ZAAD, eDahab, cash and bank entries are manual and unverified.

**Development and limits** — see [testing](docs/TESTING.md), [release status](docs/STATUS.md), [security](docs/SECURITY.md), [deployment](docs/DEPLOYMENT.md), [API](docs/API.md) and [project plan](docs/PROJECT-PLAN.md). The historical demo folder is excluded from the distribution. Do not enter private information in it.


An isolated demo of a shop transaction is available with npm run demo even before npm install. It prints example results and never connects to a live database.
