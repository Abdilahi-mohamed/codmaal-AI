# Deployment

1. Install dependencies from the repository root. Run tests, source checks, web build and native exports. Validate the dependency lockfile on a connected runner.
2. Create a dedicated Atlas database and scoped user. Store the connection in MONGODB_URI. Use the backend host's approved IPs. Test restoration and separate staging from production.
3. Configure the Node host (for example Render) from the repository root. Build with npm install and npm run build. Start with npm start. Use NODE_ENV=production, HOST=0.0.0.0 in a managed container, assigned PORT, CLIENT_URL, PLATFORM_ADMIN_TOKEN and the provider secrets. Set health check to /api/health. Do not expose development storage.
4. The backend can serve admin-panel/dist directly. For a separate Vercel admin build use repository root, npm run build and admin-panel/dist. Set VITE_API_URL to the HTTPS backend URL including /api. Set CLIENT_URL on the server to the admin origin without a trailing slash. Keep every secret out of Vite and Expo.
5. Set EXPO_PUBLIC_API_URL to that same backend URL plus /api. Verify app permissions, speech, physical-device camera and print flows. Use your own Android and Apple signing identities for release builds.
6. Check an isolated test business, voice review, cancellation, role access, support ticket and suspension. Monitor errors and version conflicts before admitting customers.
