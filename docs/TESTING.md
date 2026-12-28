# Verification

Run npm test from the root. Node's test runner covers ledger math, overselling, reversals, transfers, supplier balances, Somali corrections, tenant isolation, branch access, employee revocation, duplicate requests, refresh, logout, admin separation, suspension, quota and tickets. Provider and mobile client contract tests use mocked fetch. Data is isolated in memory.

npm run check uses TypeScript for syntax and selected unresolved name checks in JavaScript and JSX. It does not replace a production build. Run npm run build and npm run build:mobile on a connected machine after dependency installation.

Before release test a dedicated Atlas database, Express middleware over HTTPS, real OpenRouter text, STT, TTS and image models, device microphone consent, rejected camera access, offline drafts and reconnect. Confirm a cashier cannot access accounting or another branch. Validate receipts, refunds and date boundaries with real merchants. No real funds should move during these tests.


Run npm run demo for a synthetic account in isolated memory. To run the opt-in MongoDB test, set CODMAAL_TEST_URI to a disposable database named codmaal_<id>_test. This creates a test workspace and indexes. Never use a live database.
