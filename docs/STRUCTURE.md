# Codmaal project structure

| Workspace | Entry | Purpose |
|---|---|---|
| frontend | index.js and App.jsx | React Native merchant app |
| backend | src/index.js | Node.js API, MongoDB and OpenRouter |
| admin-panel | src/main.jsx | Private React administrator console |

## Frontend

src/routes/navigation.js selects accessible screens. AppController coordinates the session, offline drafts and voice. The modules folder separates auth, transactions, inventory, reports, team and voice. Shared controls and themes are under components and styles. The services folder contains the mobile API client.

## Backend

The HTTP handler in routes/http.js uses the route registry in routes/routes.js. The dispatcher authenticates requests and invokes controllers. The modules folder owns permissions, accounting, inventory transfers, proposals, AI and administration. The workspace model and repository isolate persistence. Database credentials belong in backend/.env.

## Admin panel

The admin controller composes the administrator screens and calls services/platform.js. Routes live in routes/navigation.js. Admin credentials cannot authorize merchant operations.

## Commands

Run npm install at the root. Use npm run backend, npm run frontend and npm run admin in separate terminals. npm run dev starts the API and admin together. The previous npm script names remain aliases. Run npm test and npm run check after changing module boundaries.
