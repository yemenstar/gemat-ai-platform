# GEMAT Interviews and Live Translator

## Release gates
- Preview branch only; do not merge or deploy to production until tested.
- Authenticated interview participants, expiring room access, explicit consent for recording and transcription.
- Bidirectional speech recognition, translation and speech synthesis via server-authorized provider sessions. Keep credentials server-side.
- Validate Arabic, English, Tagalog, Cebuano, Amharic, Oromo, Tigrinya and Bengali individually; unsupported speech pairs must fall back to human interpretation or text, never silently claim support.
- Azure F0 is a candidate, not an activated service. Verify current quotas and commercial terms; enforce server-side usage limits and fail closed. No paid tier without approval.
- Interview report: evidence-linked answers, skills demonstrations, factual consistency with verified records, observable professional conduct; no emotion, personality, honesty or biometric inference. Translation uncertainty is not a candidate fault. Human review and correction before publication; no automated hiring decision.
- Store recordings only with consent, private access and defined retention. PDF report available only to authorized parties.

## Implementation status
Specification only. Video transport, speech provider integration, authentication, database schema, reporting, tests and deployment remain pending.
