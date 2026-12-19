# GEMAT ALEKHTIAR — AI Platform V2
شركة قمة الاختيار للاستقدام | Independent Next.js preview, version 0.2.0.

This revision builds on the existing GEMAT starter and keeps the exact supplied logo, navy and gold brand, original contact numbers and the Philippines, Ethiopia and Bangladesh only. It does not modify the production website or DNS.

## Preview features
- Arabic/English responsive design, RTL/LTR, recruitment country selector.
- Three explicitly fictional search examples with filters by country, skill and illustrative experience. They are not actual candidates or availability claims.
- Local-only demo requests, reference lookup and public admin demonstration with stage updates. State resets on refresh; no personal data is collected.
- Bilingual scripted FAQ mode; no actual AI service is active by default. Assistant API exists but requires explicit GEMAT_AI_ENABLED=true and a server-side OPENAI_API_KEY. Before enabling, implement and verify shared rate limiting, abuse protection, billing caps and privacy handling. Never commit keys.
- Direct phone and WhatsApp links copied from the original project.
- Enquiry API remains disabled; the SQL schema is a starting point, not a connected database.

## Build
    npm ci
    npm run typecheck
    npm run build
    npm start

## Staging deployment
Use the existing repository yemenstar/gemat-ai-platform and its existing Netlify preview only. Prefer a new branch (e.g. v2-preview), inspect the diff and open a PR for review. Netlify deploy previews depend on current project settings. Alternatively commit the reviewed changes to the configured staging branch and allow Netlify to rebuild. Do not link, transfer, or configure the official domain.
Keep node_modules, .next, .env and all credentials out of Git.
Build command: npm run build. Retain the existing Netlify Next.js integration.
The archive contains project source, not a static export; upload extracted files/folders.

## Before real production operation
Connect an independent Supabase project, configure RLS and staff authentication/roles, implement secure server endpoints, approved profile publication consent, retention, audit logs, validated inputs, request tracking authorization, backups and monitoring. Verify actual company data and legal/privacy copy. Do not accept live requests or publish worker records before these checks. No changes to DNS or current hosting.

## V2.1 operations upgrade
Read SETUP-V2.1.md first. V2.1 adds private staff management, company-supplied price and duration previews, database-ready enquiry storage and tracking, and deterministic price answers. The previous V2 notes describe the original demo and are superseded by the V2.1 setup guide where they differ.
