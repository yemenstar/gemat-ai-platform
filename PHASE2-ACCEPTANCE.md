# GEMAT commercial phase 2 — protected acceptance preview

User explicitly said privacy/overseas processing is not approved; no real personal data, opening registrations or public production release is authorized. All three database gates remain false: live_intake, registration_open, cv_publication_open. No paid subscriptions or domain changes.

Implemented:
- Customer-owned requests and appointments, admin confirmation, office/phone/video meeting requests; approved Google Meet/Teams link supplied by staff, not embedded conferencing.
- Atomic combined intake limits: 2/minute, 5/24 hours per authenticated account, 150/24 hours globally. No direct public access to quota trigger.
- Separate CV publication gate, private 60-second admin media preview, fixed draft media path policy.
- Customer email signup and PKCE recovery UI behind registration gate. Before enabling, configure exact redirect URLs, email confirmations, SMTP/delivery and service-level signups; verify with an authorized test account. Admin password recovery remains a staff procedure.
- On-device experimental translation and local speech only where supported. No live interpretation, no paid AI calls; guided assistant remains informational.
- Admin navigation and owner filtering.

Verification: TypeScript and Next build passed; smoke routes and assistant checked. Phase2 SQL assertions ran in a rollback transaction (intake gate, CV publication gate, ownership, customer update rejection, quota, admin confirmation, meeting host constraint, anonymous access). Subsequent read confirmed no test rows and all gates false. The user demonstrated real admin sign-in for phase 1. Actual media upload, complete end-user email flow, real meeting and language compatibility require acceptance tests, not completed.

Remaining launch standards: company privacy/cross-border/retention approval; account delivery and auth-level signup control, leaked-password protection warning, staff-reviewed CV media, real customer acceptance, smart service compatibility and approved spending. Never merge to main before completing release criteria.
