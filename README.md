# S.M. Toha — Portfolio

React 19 + TypeScript + Vite front end with an Express server, an admin studio (CMS),
live GitHub data, a Gemini-powered assistant and PWA support. English and Bangla.

## Run locally

Prerequisites: Node.js 20+

```bash
npm install
cp .env.example .env.local   # then fill in the values you need
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm start` (production), `npm run lint` (type-check),
`npm test` (unit tests).

## Environment variables

| Name | Needed | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | for the AI assistant | Gemini API key used by the server. |
| `GITHUB_USERNAME` | optional | GitHub account shown on the site. Defaults to `smtoha`. |
| `GITHUB_TOKEN` | recommended | Server-only token. Enables the real contribution calendar, a 60-second commit feed, and private/collaboration repositories in the admin import panel. |
| `ADMIN_PASSCODE` | for the admin studio | Passcode that unlocks `/admin`. Kept on the server only. Without it, admin stays locked. |
| `ADMIN_TOKEN` | for private imports | Secret the admin panel must send before private repositories are listed or imported. |

Without `GITHUB_TOKEN` the site still works from the public GitHub API, but that API allows
60 requests per hour per server IP, so data refreshes every 10 minutes and the calendar is
built from public events of the last 90 days.

## Live GitHub integration

- **Home page panel**: profile numbers, contribution calendar, the latest commits (each row
  links to the commit on github.com) and top repositories. Nothing is placeholder data; if
  GitHub cannot be reached the panel says so.
- **Star counts** on project cards are read live from GitHub for projects linked to a repo.
- **Admin → Projects → GitHub import**: load the repositories of an account, tick the ones to
  show, review the generated cards and press **Publish**. Nothing goes live before that
  confirmation. Private repositories become case studies with no source link; repositories
  owned by someone else become team projects. "Re-sync" refreshes stars and language without
  touching edited text.

Endpoints: `GET /api/github`, `GET /api/github/commits`, `GET /api/github/repos`,
`GET /api/github/import?repo=owner/name`.

## Admin studio

Open `/admin` (or press Ctrl/Cmd + Shift + A) and enter the passcode you set in
`ADMIN_PASSCODE`. A correct passcode gives a sign-in that lasts 12 hours. Every private
API route (contact inquiries, site content, uploads, analytics, audit log, cache refresh)
refuses requests without it.

Saved content is stored in the browser and in a JSON file on the server
(`/tmp/portfolio-site-config.json`). On hosts with an ephemeral file system that file is
lost on redeploy, so export a JSON backup from Admin → Settings after larger edits.
