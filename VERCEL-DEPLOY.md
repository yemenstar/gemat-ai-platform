# GEMAT preview deployment on Vercel

This project is a standalone preview deployment. Do not connect or change the production domain `gemat-alekhtiar.com.sa`.

## Import settings
- Framework preset: Next.js
- Root directory: `gemat-ai-platform` (if importing the parent repository)
- Build command: `npm run build`
- Install command: `npm install`
- Output directory: leave blank (Next.js default)
- Suggested project name: `gemat-ai-platform-preview`

## Environment variables
The AI assistant requires `OPENAI_API_KEY` as a server-side environment variable. Add it only in Vercel Project Settings > Environment Variables; never commit it to source control or share it in chat.

The enquiry endpoint and Supabase integration require the Supabase project URL and appropriate server-side keys to persist submissions. Until configured and tested, do not present the enquiry form as a confirmed submission channel.

## Domain safety
Use only the Vercel-provided `*.vercel.app` preview URL. Do not add the company production domain, edit DNS, or change the current website hosting.
