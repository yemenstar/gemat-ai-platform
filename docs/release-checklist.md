# Release checklist: gemat-ai.online

Nothing here has been released. Items marked **Blocker** must be closed before the site takes real customers. The site can be shown as a demonstration without the "real data" section.

## Company decisions
- [ ] **Blocker** Confirm prices: Philippines SAR 15,500, Ethiopia SAR 4,300, Bangladesh SAR 9,000, VAT included, insurance excluded.
- [ ] **Blocker** Confirm the wording of the 90-day period. The site says "the period set for each order is 90 days", beside an estimate of 45–60 days.
- [ ] Confirm phone 920007209 and WhatsApp 0505627031.
- [ ] Decide whether the public site opens as a demonstration or waits for real orders.

## Legal and privacy
Management has agreed to show the draft notice. That is not legal approval.
- [ ] **Blocker** Legal review of the privacy notice, the consent wording and the legal basis for each purpose.
- [ ] **Blocker** Fill the square-bracket gaps: address, commercial registration, privacy contact, providers, countries, response time.
- [ ] **Blocker** Decide on data leaving Saudi Arabia. Hosting functions run in the United States; check the database location too. No transfer is approved.
- [ ] **Blocker** Confirm the 365-day limit for closed enquiries without a contract, and the periods for contract records.

## Before accepting real data
Intake is off: `/api/enquiry` returns 403 and the form fields are disabled.
- [ ] **Blocker** Store consent records: purpose, notice version, time and withdrawal.
- [ ] **Blocker** Build and test automatic deletion at or before 365 days, with legal-hold exceptions. Today the limit is only stated, because nothing is stored.
- [ ] **Blocker** Test the manager sign-in and database access rules against the real service. The tests here simulate both.
- [ ] Add rate limits, spam protection, an audit log and a data-breach procedure.

## Interviews and translation
- [ ] **Blocker for real interviews** Choose and approve a call relay service, then test between different networks.
- [ ] **Blocker for real interviews** Native speakers check the Tagalog, Amharic and Bengali phrases.
- [ ] Choose a translation service for free speech in those three languages, or use human interpreters.
- [ ] Test the Arabic speech feature with real speakers.

## Technical checks on the preview
- [ ] The preview build succeeded, and opening it signed out asks for the team login.
- [ ] Sign in at `/admin` with a real manager account and open all four pages.
- [ ] Open an interview room between two authorised people. This is the only place the live room service can be checked.
- [ ] Test on a real iPhone (Safari) and a real Android phone, including adding the app to the home screen.

## On release day
- [ ] Remove the `X-Robots-Tag: noindex` header in `next.config.ts` if the site should appear in search. Keep it for `/admin`.
- [ ] Change the demonstration banner and app name only once real orders are open.
- [ ] Merge to `main`. This publishes to gemat-ai.online; no DNS change is needed.
- [ ] Check on the live domain: HTTPS, both languages, prices, contact links, consent bar, `/admin` sign-in.
- [ ] Note the previous production deploy so it can be restored.
- [ ] Leave gemat-alekhtiar.com.sa unchanged.
