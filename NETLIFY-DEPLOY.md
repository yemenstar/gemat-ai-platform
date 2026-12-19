# GEMAT — Netlify preview deployment

This project is configured for Netlify's Next.js runtime. Deploy it to a new Netlify site with a separate `*.netlify.app` address. Do not connect or change the production domain `gemat-alekhtiar.com.sa`.

## Deploy
1. Create/sign in to a Netlify account.
2. Push this project folder to a new Git repository (recommended: `gemat-ai-platform-preview`).
3. In Netlify choose **Add new project → Import an existing project**, authorize the Git provider, and select that repository.
4. Keep the build command as `npm run build`. Netlify should detect Next.js and use the included `@netlify/plugin-nextjs` configuration.
5. Deploy using the generated `*.netlify.app` subdomain. Do not add the company domain or edit DNS.

## Environment variables
Add secrets only in the Netlify site's environment-variable settings, never in source files:
- `OPENAI_API_KEY` (optional; enables the AI assistant)
- `OPENAI_MODEL` (optional)
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (only after creating a separate staging Supabase project and reviewing its security policies)
- `SUPABASE_SERVICE_ROLE_KEY` (only if the server implementation requires it; never expose it as a `NEXT_PUBLIC_` variable)

The enquiry endpoint is currently preview-only and does not persist submissions. Do not use this preview to collect real customer or worker personal data until secure storage, access controls, consent, and retention are implemented.

## Free-plan guardrails
Netlify Free currently has a hard monthly allowance of 300 credits. When the allowance is exhausted, usage pauses until the next cycle; keep any auto-recharge/payment option disabled. Check the current pricing and terms before publishing.
