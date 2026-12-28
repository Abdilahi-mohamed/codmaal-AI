# Voice agent

OpenRouter tools may propose an allowlisted command. The backend intersects it with role permissions, resolves record IDs in the active branch, recalculates the monetary values and issues a short-lived review. The app can change a simple quantity or price, cancel, or approve. A correction replaces the proposal. Only transactions commits a proposal. No provider can execute queries or authorize changes.

Use npm run connect:ai for the local PKCE setup. See https://openrouter.ai/docs/guides/overview/auth/oauth and https://openrouter.ai/docs/guides/overview/multimodal/audio. Set a compatible tool model in OPENROUTER_CHAT_MODEL. Configure speech and vision only after checking provider pricing and Somali support. Without a key the server recognizes a limited grammar. It still requires network access from the phone.
