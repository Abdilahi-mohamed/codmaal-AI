# Codmaal AI — Project plan

<details><summary>1. Overview</summary>

- **Magaca:** Codmaal AI — Smart Business Management.
- **Ujeeddo:** Maamul ganacsi oo codka Af-Soomaaliga ku salaysan.
- **Users:** Ganacsatada yaryar, gaar ahaan dadka aan wax akhriyi/qori karin ama aan foomamka digital-ka buuxin karin.
- **Natiijo:** Iib iyo kharash la diiwaangelin karo, kayd sax ah, hagis cod iyo warbixin la fahmi karo.
</details>

<details><summary>2. The Problem</summary>

Ganacsatada Hargeysa waxay la kulmaan dhibaato diiwaangelinta iibka, kharashka, alaabta iyo daymaha. Qaar waxay isticmaalaan buug, xisaabiye, xusuus ama qof kale. Dadka aan wax qori karin waxay ku tiirsanaan karaan caawimo. User-ku wuxuu sheegay inuu sameeyey observation iyo waraysiyo kooban; tiro iyo natiijooyin gaar ah weli lama diiwaangelin. Xal cod ku salaysan ayaa mudan in la tijaabiyo.
</details>

<details><summary>3. The Solution</summary>

Cod → transcription → intent extraction → validation → user approval → transaction → stock/report update. Voice guide wuxuu sharxayaa badhamada, ku celin karaa sharaxaadda, wuxuuna taageeraa tallaabada xigta. Kala duwanaanshaha: accessibility-first, Somali language and voice-first approval. Faa'iidada la filayo: yaraynta khaladaadka iyo ku tiirsanaanta dadka kale. Waa hypothesis u baahan user testing.
</details>

<details><summary>4. Documentation</summary>

- [Software requirements](SRS.md)
- [System architecture](ARCHITECTURE.md)
- [Database design](DATABASE.md)
- [API documentation](API.md)
- [Testing documentation](TESTING.md)
- [Deployment guide](DEPLOYMENT.md)
</details>

<details><summary>5. Modules / Features</summary>

Auth, Dashboard, Voice AI, Sales, Expenses, Inventory, Customers/Debts, Suppliers, Purchases, Insights, Reports, Notifications, Settings. The web app is the platform admin panel. Mobile contains merchant workflows, employee roles and branches.
</details>

<details><summary>6. Tech Stack</summary>

React + Vite, Tailwind CSS and custom styles; Node.js + Express; MongoDB/Mongoose; rotating opaque tokens and scrypt; OpenRouter chat, speech and transcription; Git/GitHub; Render or Vercel plus Render for split hosting. No external dependencies in standalone demo.
</details>

<details><summary>7. Architecture</summary>

React admin and React Native merchant app → REST API → domain service → MongoDB or in-memory store. AI adapters are isolated from write operations. A user-confirmed transaction is validated again on the server. Optimistic version checks prevent concurrent lost updates. Auth token identifies workspace; client cannot specify another tenant.
</details>

<details><summary>8. User Flow</summary>

Mobile registration/login → business dashboard → enable voice guide (browser click may be required) → add product → voice input → review proposal → confirm or cancel → persist → stock and report update. Error states: missing product, insufficient stock, denied microphone, unsupported voice, API timeout/limit, expired token, concurrent update. Manual form fallback. See SRS for acceptance criteria.
</details>
