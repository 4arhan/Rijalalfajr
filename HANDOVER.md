# Handover

A note for whoever picks this project up next, person or Claude session. It says where things stand on 3 December 2026. `README.md` describes what the app does; this file covers how it is run and what is left.

## Where things are

| Thing | Where |
|---|---|
| Code | GitHub `4arhan/Rijalalfajr`, branch `claude/ramadan-fajr-mosque-app-120ibb`. All work so far is on this branch. |
| Live site | https://rijalalfajr.app (redirects to `www.`), hosted on Vercel |
| Database | Postgres, connected to the Vercel project behind rijalalfajr.app |
| Domain | Registered at Namecheap |
| Marketing files | `marketing/` in this repository |

There is a second Vercel project at `rijalalfajr.vercel.app`. It has **no database**, so its API does not work. Use rijalalfajr.app for everything, including links and QR codes, because share links are built from the address the page is opened on.

## How it is built

- **Web app:** React 19, Vite, TypeScript, in `src/`. The landing page is `src/pages/Auth.tsx`.
- **About page:** a separate static page in `about/`, served at `/about/`.
- **API:** Hono, in `server/`, served on Vercel from `api/index.ts` at `/api/*`.
- **Database:** Postgres through `pg` when `DATABASE_URL` (or a similar variable) is set; otherwise a local PGlite database in `.data/`. The schema is created and migrated at start-up in `server/db.ts`.
- **Languages:** 15. A key is the English text. Translations are in `src/locales/` and `about/locales/`.

Commands:

```
npm install
npm run dev        # app and API together, local database
npm run seed       # demo mosques and check-ins, only on an empty database
npm test           # 45 API tests
npm run build      # type-check and build
npm run i18n       # collect text and check every translation is complete
```

To look at the app as it is at Fajr at any hour: `DEMO_NOW=2026-11-28T05:50:00Z npm start`. The demo account after seeding is `demo@rijalalfajr.app` / `fajr-demo-1`.

Rules that have been followed so far:

- Any new text shown to people goes through `t()`, `tn()` or `tx()` and is translated into all 15 languages; `npm run i18n` must report every language complete. A plural must contain `{n}`.
- Develop on the branch above. No pull request unless the owner asks for one.

## What is finished

- Check-in by mosque screen, printed poster and attendance list; family check-in; member cards.
- Streaks, badges, podiums, challenges with prizes and certificates, squads, classes, organisations, the world leaderboard.
- Twelve community features: who haven't we seen, roll of honour, prize wish-list, "I'm awake", ask to be excused, Masha'Allah and milestones, my patterns, family table, importing names from a spreadsheet, weekly awards, friendly match, the add-to-home-screen guide.
- The two how-to guides as PDFs at `/guides/worshippers-guide.pdf` and `/guides/mosque-admins-guide.pdf`, with a Guides section on the landing and about pages and links in Me and Manage.

## What is still open

**Before a lot of traffic arrives**

1. **Vercel plan.** The owner was advised to move to Pro ($20 a month) and set a spending limit. Whether this has been done is not known.
2. **Pooled database address.** Confirm in Vercel that the database variable is the pooled one. Each copy of the API opens up to 3 connections (`server/db.ts`).
3. **Rate limiting.** The app has none. Add a Vercel Firewall rule on `/api/auth/*`, or limit in code.
4. **Caching.** The world leaderboard and public mosque pages are worked out on every request. A short cache (30 to 60 seconds) would take most read traffic off the database.
5. **Start-up check.** Every new copy of the API runs the schema migration before answering, which slows the first request in a burst.
6. **No load test has been run.**

**Not built yet**

- **Email.** The app sends none: no password reset, no email verification. The owner was setting up SMTP DNS records at Namecheap; which provider was chosen is not known.
- **Sponsoring a city.** A sponsor can choose one mosque or a whole country, not a city. The owner asked about city-wide sponsorship.
- **Phone notifications and store apps.** The app says these are coming.
- **Guides in other languages.** The two PDFs are English only.

**Worth a check by a person**

- The translations of the Guides section and the guide links were written without a native speaker's review.
- The hadith and Quran lines used in the guides and posters (Sahih Muslim 657, Sunan Abi Dawud 561, Quran 5:2) should be checked by an imam before wide use.

## The marketing folder

| Folder | What is in it |
|---|---|
| `marketing/guides/` | The two slide packs as PowerPoint and PDF: a guide for worshippers (25 slides) and a guide for mosque admins (34 slides). The PDFs on the site are copies of these. |
| `marketing/instagram/series-1/` | Ten posts introducing the app |
| `marketing/instagram/top-10-features/` | Ten posts, one for each feature |
| `marketing/instagram/extras/` | The sponsorship post, and a two-post summary of the app built around encouraging each other |
| `marketing/instagram/captions.txt` | A caption and hashtags for each post, in posting order, and a profile bio |
| `marketing/brand/` | Instagram profile photo and Facebook cover |
| `marketing/source/` | The scripts that made the slide packs and posters |

All posts are 1080 × 1350. Screenshots in them come from the seeded demo (Masjid an-Noor, Birmingham), so the names are not real people.

The scripts in `marketing/source/` are kept for reference. They were written to run from a temporary folder and contain paths to it, and the slide-pack scripts need a folder of screenshots that is not in the repository. To change a poster or slide: run the app locally with the seed and `DEMO_NOW`, take the screenshots again with the `capture*.js` scripts, fix the paths at the top of each script, then run it.
