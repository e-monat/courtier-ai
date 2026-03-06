# Courtier AI - Lead Response Engine

Next.js App Router + TypeScript + Tailwind + Supabase (Auth/Postgres/RLS).

## Setup

1. Create a Supabase project in `https://supabase.com/dashboard`.
2. In Supabase: `Project Settings` -> `API`, copy:
   - `Project URL`
   - `anon` key
3. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
```

4. In Supabase SQL Editor, run [schema.sql](C:\Users\emona\Documents\Agent\courtier-ai\supabase\schema.sql).
5. Install dependencies:

```bash
npm install
```

6. Start app:

```bash
npm run dev
```

## Implemented foundation

- Supabase SSR/browser helpers
- Auth pages: `/login`, `/signup`, `/logout`
- Protected dashboard: `/dashboard`
- Lead capture API: `POST /api/leads` (authenticated, validated with Zod)
- Public lead capture API: `POST /api/leads/public`
- Public form page: `/lead-capture/[orgPublicKey]`
- Multi-tenant schema: `organizations`, `profiles`, `leads`, `messages`
- RLS policies scoped by `org_id`
- AI language detection (`fr`/`en`) on lead creation
