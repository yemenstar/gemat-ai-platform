# V2.1 local verification
- TypeScript and production Next.js build: PASS.
- SQL migration tested in embedded PostgreSQL-compatible PGlite: seed draft prices/durations, partial price publication, shared atomic quota, anonymous table access denied.
- Chromium and HTTP tests: admin preview, displayed company-provided prices/durations and tax/insurance conditions, local UI without private data, blocked real request when unconfigured, blocked unauthorized edit and wrong origin, deterministic assistant response with preview label, mobile width.
- Supabase live instance, actual login, live submission, Netlify gateway/deployment and remote repository integration are NOT verified or configured.
