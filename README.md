# GEMAT ALEKHTIAR — AI Recruitment Platform (Starter)

Brand: GEMAT ALEKHTIAR RECRUITMENT COMPANY
Arabic: شركة قمة الاختيار للاستقدام
Domain target: gemat-alekhtiar.com.sa
Approved source countries on this site: Philippines, Ethiopia, Bangladesh only.

## What is included
- Next.js 15 + React 19 application starter.
- Arabic-first RTL UI with English language toggle.
- Supplied company logo copied unchanged to `public/gemat-logo.webp`.
- Responsive landing page, services, approved countries, profiles placeholder, process, about and enquiry sections.
- AI assistant UI and server API route. The assistant is not live until `OPENAI_API_KEY` is configured on the server.
- Supabase schema starter for enquiries, worker profiles and CRM contacts. No public database policies are enabled.
- No WordPress dependency.

## Run locally
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local`.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000`.

## Enable AI assistant
Set `OPENAI_API_KEY` in server environment. Optionally set `OPENAI_MODEL`.
Never put API keys in `NEXT_PUBLIC_*` variables or browser code.

## Database
Create a NEW dedicated Supabase project (not connected to the current website), review `supabase-schema.sql`, then run it in that project's SQL editor. Configure environment variables. Add authentication, staff roles, audit logs, retention rules and security policies before storing real personal data.

## Production work still required
- Connect enquiry endpoint to Supabase and email/CRM notification; currently it is preview-only and does not store submissions.
- Implement staff authentication, roles and audit logging.
- Build secure CRUD for worker profiles and verified availability.
- Add rate limiting, CAPTCHA/anti-spam, privacy notice, consent and data retention.
- Confirm company-approved legal copy, services, fee details and operational workflows.
- Add Arabic/English SEO metadata, analytics/consent controls, monitoring, backups and production tests.
- Configure domain/DNS and hosting only after company approval.

## Safety / deployment
This project is standalone and has not accessed or modified `gemat-alekhtiar.com.sa`. Deploy first to a separate staging URL. Do not point the production domain or change DNS until the owner approves.


## Preview limitations

- The AI assistant requires `OPENAI_API_KEY` in the hosting provider environment settings. Without it, the assistant displays a contact fallback.
- The enquiry form endpoint is deliberately disabled in this preview and does not store or transmit personal information. Do not collect real customer or worker data until secure storage, access controls, consent and retention are implemented and tested.
- No production domain or DNS configuration is included.

## V2 website
Customer pages use fictitious data held in the browser tab (`lib/demo.ts`). Prices, timing, services and the retention limit are defined once in `lib/catalog.ts`. Optional storage and downloads wait for consent (`lib/consent.ts`).

Management pages (`/admin`, `/admin/orders`, `/admin/reports`, `/admin/tools`) sit behind one manager sign-in (`components/AdminGate.tsx`). That gate hides screens; the database access rules protect stored data.

Before going live, work through `docs/release-checklist.md`.

Checks: `npm run typecheck`, `npm run lint`, `npm run test:signaling`, and the Playwright suite in `qa/` (see `PREVIEW-MOBILE-QA.md`).

<!-- GEMAT: rebuild after production environment configuration update. -->
