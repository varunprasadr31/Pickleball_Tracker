# Pickleball Tracker

Mobile-first pickleball performance tracker built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## What it includes

- Magic-link auth with Supabase when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured.
- Local demo mode when Supabase is not configured yet.
- Game logging with date, partner, opponent 1, optional opponent 2, score, win/loss, missed bad serves, net return errors, and notes.
- Weekly trend charts, win rate, recent games, most common errors, and rule-based improvement suggestions.
- Offline-friendly local cache and queued sync for future reconnection.
- Installable PWA shell with a web manifest and service worker.
- Optional AI coaching via `POST /api/coach` when `OPENAI_API_KEY` is set.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env.local
   ```

3. Add Supabase and OpenAI values to `.env.local`.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

If you skip the Supabase keys, the app still opens in local demo mode so you can test the UI and offline flow immediately.

## Supabase setup

1. Create a Supabase project.
2. Enable email authentication in the Supabase Auth settings.
3. Run the SQL in [supabase/migrations/001_init.sql](/Users/varun/Miscellaneous/Codex/Pickleball/supabase/migrations/001_init.sql).
4. Add these variables to `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```

5. In Supabase Auth URL settings, add your local and deployed callback URLs:
   - `http://localhost:3000/auth/callback`
   - `https://your-domain.com/auth/callback`

`SUPABASE_SERVICE_ROLE_KEY` is documented for future secure server tasks, but the current app path works without it.

## AI coaching setup

Add:

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
```

If `OPENAI_API_KEY` is missing, the dashboard still works and the AI button returns a friendly fallback message.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run test
npm run test:watch
npm run test:e2e
```

`npm run build` uses webpack mode because it proved more reliable than the default build path in this environment.

## Testing

- Unit tests cover score derivation, analytics, queue compaction, suggestions, and route-access rules.
- Playwright smoke tests cover logging a game and the AI fallback flow in demo mode.

Run unit tests:

```bash
npm run test
```

Run E2E tests after installing Playwright browsers:

```bash
npx playwright install
npm run test:e2e
```

## Deployment

Recommended stack:

- Frontend hosting: Vercel
- Database and auth: Supabase

Deploy flow:

1. Push the repo to GitHub.
2. Import the project into Vercel.
3. Add the same environment variables from `.env.local`.
4. Set the production callback URL in Supabase Auth.
5. Deploy and add the site to your phone home screen.
