# Deploying Code Carf

The app (UI and API) is one Next.js container. It runs on Render; the database and the
private evidence files live on Supabase. Every merge to `main` redeploys automatically
once CI is green, and the container applies pending migrations on start.

## 1. Supabase (database and file storage)

1. Create a project at supabase.com and note the database password.
2. **Database URL**: Project Settings → Database → Connection string → **Session pooler**
   (works over IPv4). Replace `[YOUR-PASSWORD]`. It starts with `postgresql://`.
3. **Storage**: create a bucket named `teacher-documents` and keep it **private**. It holds
   teacher evidence files and learners' handwritten answer images (under `handwritten/`);
   neither is ever served from a public link.
4. **API keys**: Project Settings → API → copy the project URL and the `service_role`
   key. The service key is a secret: server only, never in the browser or in git.

## 2. Render (the app)

1. Push the repo to GitHub, then in Render choose New → Blueprint and select the repo.
   It reads `render.yaml`.
2. Fill the variables Render asks for:
   - `DATABASE_URL`: the Supabase session pooler URL
   - `SUPABASE_URL`: the project URL (`https://<ref>.supabase.co`)
   - `SUPABASE_SERVICE_ROLE_KEY`: the `service_role` key
   - `CRON_SECRET`: a random secret string (>= 16 chars) used to authenticate `POST /api/cron/weekly-top-badge`
3. Deploy. The first start runs `prisma migrate deploy` (this also inserts the roles).
4. Open the Render URL.

Free Render services sleep after about 15 minutes without traffic; the next visit takes
30–60 seconds to wake. Open the site once before a demo.

### Grading code submissions

With `GRADER_ADAPTER=mock` code is never executed and every submission passes, so the admin
cannot publish a contest that has coding exercises. To grade for real, set in Render:

- `GRADER_ADAPTER` = `judge0`
- `JUDGE0_URL` = your Judge0 server, or the free public one at `https://ce.judge0.com`

The public server receives the learner's source code and the test data, and may be slow or
rate limited. Multiple-choice and fill-in-the-key questions are graded by the app itself and
need none of this.

### Classroom video meetings

Live classes use LiveKit for camera, microphone, screen sharing and chat. Create a free project
at cloud.livekit.io and set `LIVEKIT_URL` (starts with `wss://`), `LIVEKIT_API_KEY` and
`LIVEKIT_API_SECRET` in Render. Without them a live class still has polls, hands and attendance,
just no video. Locally: `livekit-server --dev` with `ws://localhost:7880`, `devkey`, `secret`.

## 3. Scheduled weekly badge job (GitHub Actions)

`.github/workflows/weekly-top-badge.yml` runs every Monday at `00:15 Asia/Ho_Chi_Minh`
(`15 17 * * 0` UTC) and calls `POST /api/cron/weekly-top-badge` so GitHub Actions never
needs `DATABASE_URL` or Supabase credentials.

In your GitHub repository → Settings → Secrets and variables → Actions, set:

- Variable (or Secret) `APP_URL`: your Render service URL (e.g. `https://code-carf.onrender.com`)
- Secret `CRON_SECRET`: the exact same `CRON_SECRET` configured on Render

The job automatically catches up on recent missed weeks (up to 4 closed weeks) and is
safe to re-trigger via **Actions → Weekly Top Badge → Run workflow**.

## 4. Demo accounts (once)

Migrations do not create accounts. From your machine, point the seed at Supabase and
choose a password that is not the public default:

```bash
DATABASE_URL="<supabase session pooler url>" SEED_PASSWORD="<strong password>" npm run db:seed
```

This creates `admin@`, `teacher@`, `student@` and `grader@local.test` with that password
plus sample paths and a contest. Share the password only with the people who need it.

## 5. Sample C++ path (optional)

After the deploy that includes the exercise migration has finished, seed the sample path
from your machine. `SEED_TEACHER_EMAIL` is an existing teacher or admin account that will
own the path (it defaults to `teacher@local.test`):

```bash
DATABASE_URL="<supabase session pooler url>" SEED_TEACHER_EMAIL="<teacher email>" npm run db:seed:cpp
```

It is safe to run again: the path, rooms, exercises and test cases are updated in place.

## 6. Teacher library

Nothing to run: each teacher's library (`/gv/library`) fills itself from their paths the
first times they open it (one category per path, a copy of every exercise, every YouTube
video in the lessons, a copy of every attached file). Each item is brought in once, so
deleting it from the library does not bring it back. The migrations it needs run on deploy.

To fill every library in one go instead (for example right after seeding new paths):

```bash
DATABASE_URL="<supabase session pooler url>" STORAGE_DRIVER=supabase SUPABASE_URL="<project url>" SUPABASE_SERVICE_ROLE_KEY="<service role key>" npm run db:seed:library
```

Add `-- --no-files` to skip copying attached files; set `SEED_TEACHER_EMAIL` to process a
single teacher. It is safe to run again.

## 5. Contest reminders scheduler (Issue #48)

Upcoming contest reminders are triggered by the GitHub Actions workflow `.github/workflows/contest-reminders.yml` (`*/30 * * * *` UTC and `workflow_dispatch`), which sends `POST {APP_URL}/api/cron/contest-reminders`.

> **Important:** Scheduled (`schedule`) workflows only run automatically on the repository's default branch (`main`) after the workflow is merged. They do not run on a schedule from feature branches.

### GitHub Repository configuration

1. Open **Settings → Secrets and variables → Actions**.
2. Under **Variables**, create `APP_URL` with the deployed base URL (for example, `https://code-carf.onrender.com`; trailing slashes are handled automatically). You may also store `APP_URL` as a Secret if preferred.
3. Under **Secrets**, create `CRON_SECRET` with a strong random secret.

### Render configuration

1. In the Render dashboard for the web service, set Environment Variable `CRON_SECRET` to the **exact same value** as the GitHub Secret `CRON_SECRET`.
2. Ensure PostgreSQL has applied the Issue #48 migration (`prisma/migrations/20261117000000_in_app_notifications`, run automatically on container start via `prisma migrate deploy`).

### Verification after merging to `main`

1. Confirm the Render deployment succeeds.
2. Open **GitHub Actions → Contest Reminders**.
3. Click **Run workflow** to trigger a manual run.
4. Verify the workflow completes with HTTP `200` and logs the JSON summary (`contestsScanned`, `notificationsCreated`).
5. Verify the expected `CONTEST_UPCOMING` notifications appear in PostgreSQL (`Notification` table) or in the bell UI for registered participants.

## Notes

- Email is not sent yet (the console mailer only logs). Tracked in #109.
- Never commit `.env` or the service key. Rotate the key in Supabase if it leaks.
- To redeploy manually: Render dashboard → Manual Deploy.
