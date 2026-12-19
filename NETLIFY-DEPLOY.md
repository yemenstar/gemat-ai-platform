# V2 – Netlify staging
Use the existing GEMAT preview project only. Do not modify domain, DNS or main company hosting.
1. Extract the ZIP; upload the files and folders inside gemat-ai-platform to the existing repository, preserving their paths.
2. Prefer a V2 branch and PR; use a Netlify Deploy Preview if configured. Verify all changed files first. Existing Netlify configuration detects Next.js.
3. Build command: npm run build. Follow Netlify's framework detection for publish output.
4. Verify both Arabic and English, filters, local demo request creation and tracking, demo admin stage change, and scripted FAQ mode.
5. Keep GEMAT_AI_ENABLED=false (default). No real database connection or data collection.
6. Do not add any API keys to public GitHub. No production domain configuration is included.

V2.1: see SETUP-V2.1.md for the additional environment variables and database procedure. Keep live requests and AI disabled until verified. Review against the existing unmerged Netlify AI Gateway agent branch. Do not overwrite main or publish directly without comparing changes.
