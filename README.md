# MANIT Civil Portal

A free study portal for Civil Engineering students at MANIT Bhopal. Students can find their subject, download past papers (PYQs), notes and books, and revise the topics that keep coming back in exams.

Live site: https://manit-civil-portal.vercel.app

Created by Milind Kumar Singh, Civil Engineering, MANIT Bhopal.

## What it does

- **Browse by subject.** Semesters 3 to 8, with search by subject name or code and a semester filter. Labs are listed after theory subjects.
- **Resources.** Each subject has PYQs, notes, books and other files. Files download through short-lived signed links.
- **Revise by topic.** Questions from past papers are tagged with syllabus topics. Each subject has a "Most asked first" page showing which topics appear in the most papers.
- **Student uploads.** Any signed-in student can upload a PDF, JPG or PNG (up to 20 MB). Nothing is shown to others until a moderator approves it.
- **Reports.** Students can report a problem with any file.
- **Staff tools.** Review queue, PYQ digitising, and a usage page.

## Who can do what

| Role | Can do |
| --- | --- |
| Student | Browse, download, upload (max 10 pending at a time), report a file |
| Moderator | Everything above, plus approve or reject uploads, digitise PYQs, see the Stats page |
| Admin | Everything above, plus reject and block an uploader, and see the newest accounts with their emails |

Sign-up is limited to MANIT student email addresses. A database rule rejects any other Google account.

## Tech stack

- Next.js 16 (App Router, webpack build) and React, hosted on Vercel
- Tailwind CSS v4, Overpass font bundled with the app
- Supabase: Postgres with row level security, Google sign-in, file storage
- Google Gemini API (free tier) to read PYQ files and suggest questions and topic tags
- Vercel Analytics for page views

## How PYQ digitising works

1. A moderator approves a PYQ upload.
2. In **Admin, Digitise PYQs**, the moderator picks the file and clicks **Extract questions**.
3. Gemini reads the file and suggests each question with a topic tag and a confidence level.
4. The moderator checks every suggestion against the original paper, fixes mistakes, unticks anything wrong, and saves.
5. Only saved questions reach students. Nothing from Gemini is published automatically.

Topics are seeded per subject (currently Fluid Mechanics and Applied Numerical Methods). A subject needs its topics added before its papers can be tagged.

## Project layout

```
app/
  page.tsx                     Home: hero, search, subject cards
  login/                       Sign in with Google
  subjects/[id]/               Subject page and "Revise by topic"
  upload/                      Upload form
  admin/                       Review queue
  admin/extract/               PYQ digitising and review
  admin/stats/                 Usage numbers and newest accounts
  api/download/[id]/           Signed download link and download count
  privacy/                     Privacy page
components/                    Logo, HomeBrowser, MobileNav, PageHeader, DimLine, Contours
lib/                           Supabase clients, auth helper, Gemini client, UI classes, subject sorting
proxy.ts                       Keeps the session fresh and sends logged-out visitors to /login
```

## Environment variables

Set these in Vercel (Settings, Environment Variables) and in `.env.local` for local work. Never commit them and never paste the secret ones into chat or issues.

| Name | Where it runs | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | Public key. Safe to expose, protected by row level security |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only, secret | Admin actions: block uploader, delete a file, read files for digitising |
| `GEMINI_API_KEY` | Server only, secret | Gemini requests |
| `GEMINI_MODEL` | Server only | Model name, for example `gemini-3.5-flash-lite`. Change it here if Google retires a model |

## Database setup

Run these in the Supabase SQL Editor, in this order. Each one is safe to run more than once.

| File | What it does |
| --- | --- |
| Initial schema | Profiles, subjects, resources, reports, storage bucket, sign-up email rule, row level security (set up when the portal was first built) |
| `003_topics_questions.sql` | Topic and question tables, and the starting topics and questions for Fluid Mechanics and Applied Numerical Methods |
| `004_analytics_and_upload_safety.sql` | Download log, stats function, 20 MB upload limit, allowed file types, 10 pending uploads per student |
| `005_extraction_drafts.sql` | Holds Gemini suggestions until a moderator saves them |
| `006_semester8_subjects.sql` | Adds the Semester 8 subjects |
| `007_admin_safety_test.sql` | Not a migration. A read-only test that pretends to be a student and tries to take over admin. Every line should say BLOCKED |
| `008_lock_profile_roles.sql` | Stops students from changing roles on `profiles` |
| `009_admin_recent_users.sql` | Lets the admin see the newest accounts |

Run `007_admin_safety_test.sql` again after any change to the `profiles` or `resources` tables.

## Run locally

```
npm install
npm run dev
```

Create `.env.local` with the variables above first. The Google sign-in redirect must include your local address in the Supabase and Google Cloud settings.

## Deploy

Push to `main`. Vercel builds and deploys automatically. If a build fails, open the deployment in Vercel and read the log. The usual causes are a missing environment variable, a missing dependency in `package.json`, or a file saved in the wrong folder.

The Google Search Console verification tag lives in `app/layout.tsx` under `metadata.verification`. Keep it when replacing that file.

## Everyday tasks

- **Approve uploads:** Admin page. Preview the file, then Approve or Reject.
- **Block someone who uploads something harmful (admin only):** Admin page, More options, Reject, delete file and block uploader.
- **Add subjects:** insert rows into `subjects` (see `006_semester8_subjects.sql` for the pattern).
- **Add topics for a subject:** insert rows into `topics` (see `003_topics_questions.sql`), then digitise its papers.
- **See usage:** Stats page for accounts and downloads. Page views and visitors are in Vercel, under Analytics.
- **Give someone moderator access:** change their `role` in the `profiles` table from the Supabase dashboard. The app cannot do this by design.

## Security notes

- Row level security is on for every table. Students cannot write to `profiles` except their display name, and a database trigger blocks role changes by anyone who is not an admin.
- Uploads are limited to PDF, JPG and PNG, 20 MB, and held for review.
- Only staff can read the question-extraction drafts and the download log.
- Turn on 2-step verification for the Google, Supabase, Vercel and GitHub accounts that own this project.
- If the service role key is ever exposed, regenerate it in Supabase and update it in Vercel.

## Limits to know about

- Gemini free tier has daily and per-minute limits and may use prompts to improve Google products. Only PYQ files that moderators choose to digitise are sent.
- Photos of exam papers can be misread, especially figures and equations. That is why every question is checked by a person.
- Vercel Hobby and the Supabase free plan have usage limits. A free Supabase project can be paused after a period of no activity.
