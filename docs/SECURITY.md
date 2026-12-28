# Security checklist

- Use TLS, a restricted Atlas database user and secret storage. Keep backend/.env outside both frontend builds and every archive. Rotate PLATFORM_ADMIN_TOKEN by replacing it and restarting the API. Keep the admin origin restricted.
- Credentials are scrypt salted hashes. Random opaque bearer access credentials expire after 15 minutes. Server stores digests and rotates refresh credentials. Remembered sessions last up to 30 days. A suspended business loses all sessions.
- The admin console does not receive merchant financial records. Ticket text is visible to admins. Avoid sending confidential data in support messages. Authorization applies at server role and branch checks.
- Providers process the command, selected names, recordings or submitted images as needed. Cloud playback is optional. Never dictate credentials or share them in prompts. Retention policies of providers require review.
- Rate limits currently apply per server process. Before public launch add shared limits, recovery, MFA for operators, backups, incident alerting and a security review. Only use disposable data in development.
