# Architecture

The admin build in admin-panel calls only admin routes. Its platform credential is independent of merchant sessions. The Expo app in frontend uses frontend/src/services/api.js and frontend/src/modules/transactions/forms.js for authenticated requests and transaction input. Node Express routes in backend/src/index.js apply transport controls and dispatch through routes/dispatch.js. Platform actions use platform.service.js. AI uses openrouter.js and language.js. Inventory, journal and summary rules live in ledger.js and transfers.js.

One MongoDB tenant document is the atomic write boundary. The server compares the workspace version before replacing it. Only branch-aware commands selected by an authorized member reach business logic. There is no client-selected tenant override. See DATABASE.md for scaling limits.
