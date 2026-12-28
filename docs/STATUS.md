# Release status

The merchant interface is mobile only. The platform console is web only. Both use one backend. Source implementation and verified runtime behavior are different milestones.

| Area | Implemented | Remaining |
|---|---|---|
| App and admin | React Native / Expo, React / Vite, shared Node service | Install packages, build both targets and exercise real devices |
| Identity | Password with email or international phone identifier, session rotation, role and branch checks, owner revocation, separate admin key | OTP, verified contacts, PIN, password recovery, admin MFA and individual platform operator accounts |
| Voice | Somali guided prompts, OS dictation for non-secret setup fields where supported, device speech, optional authenticated OpenRouter speech, push to talk, corrections, named commands and examples | Conversation history, full hands-free registration, native streaming, VAD, offline recordings, speech quality validation and full bilingual UI |
| Shop | Cart, tax and discount amounts, credit, manual payments, stock, weighted cost, transfers, returns and ledger | Split tender, partial returns, batch-level expiry, variants, barcode generation, purchase order states, recurring expenses, reconciliation and period close |
| Reports | PDF, print, CSV, seven-day trend and conditional mean forecast, stock and due-date hints | Excel, complex forecasts, exchange-rate ledger, scheduled reports, push notifications and advanced analytics |
| Offline | SecureStore draft queue for up to eight sale/expense drafts per open account and branch, refresh polling, explicit re-review on reconnect | Cold-start offline access, fully automatic sync and background conflict handling |
| Platform | Account access, plan labels, AI quotas, support, notices, admin history | Billing provider, subscriptions and trials with payment verification, custom permissions, feature flags, detailed performance telemetry |
| Providers | Server-side OpenRouter adapters, optional receipt image review, MongoDB connection through Mongoose | Live credentials, Atlas validation, Redis, object storage, official ZAAD/eDahab, SMS, WhatsApp, email and webhook integrations |

No deployment, payment processing, signed app or performance certification is implied. The accounting model is operational bookkeeping. Validate it with an accountant before relying on formal statements.
