# Calculator — Next.js + Supabase

A responsive all-in-one calculator with Basic, Scientific, GST, EMI, Percentage, Currency, Unit Conversion, public history, deletion, reuse and CSV/XLSX export.

## Setup

1. Create a Supabase project.
2. Open Supabase SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and add your Supabase URL and **service role key**.
4. Install and run:

```bash
npm install
npm run dev
```

5. Open `http://localhost:3000`.

## Vercel deployment

Import this project into Vercel and add:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Never expose the service-role key in browser code. The app accesses Supabase only through Next.js Route Handlers.

## Privacy note

The database stores full request IP addresses because this was requested. The public history screen masks them. Add a privacy notice and retention policy before public production use.
