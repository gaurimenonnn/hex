# Hex

> **Public Review Replica:** This repository is a public replica of the Georgia Tech campus pilot configured with standard Google account authentication instead of Georgia Tech SSO/domain restrictions. It is published specifically for technical review and broader feedback gathering outside Georgia Tech prior to wider launch.
>
> **Live Prototype (Google Cloud Run):** https://hex-19199197971.us-central1.run.app

Hex is a full-stack career discovery, peer mentoring, and mock interview platform built with Next.js 15, Prisma, and the Google Gemini API. It helps university students across 32 majors explore 24 internship and new-grad tracks spanning 9 industries, pull live recruiting intelligence via Google Search Grounding, practice interviews with Gemini, and connect with AI-vetted peer mentors.

## Key Capabilities

- **Discover Roles (Gemini API + Google Search Grounding):** Combines major, selected target industries, and built-in or custom skill chips to recommend ranked internship tracks via `@google/genai`, paired with an interactive catalog and live Google Search recruiting/interview intel with verified source citations.
- **Verified Peers (AI Mentor Vetting):** Live peer mentor directory with 1-on-1 intro requests and an automated Gemini verification pipeline (supporting PDF resume extraction via `unpdf` plus LinkedIn/portfolio URLs) that evaluates concrete experience before publishing verified mentor profiles.
- **Mock Interview Finder + Gemini Coach:** Open mock interview requests backed by a click-and-drag weekly availability grid (requests stay open for multiple partners until deleted by the author), quick company/role Google Search loop lookups, and one-click structured prompt launches into Gemini for solo mock prep.
- **Career Toolkit:** Tabbed hub linking campus career platforms (Big Interview/Big Resume, Interstride, CareerShift, GTConnect, historical employer data, CareerBuzz), downloadable ATS resume/cover letter/outreach templates, and College of Computing resources automatically surfaced for CS/CM majors.
- **Authentication & Preferences:** Standard Google OAuth 2.0 sign-in (with CSRF `state` validation and verified email enforcement) plus email/password authentication, profile/industry management, and an in-workspace light/dark theme toggle.

## Security & API Cost Guardrails

- **Database-Persisted AI Quotas:** Daily (`MAX_DAILY_AI_CALLS`), Google Search Grounding daily (`MAX_DAILY_SEARCH_GROUNDING_CALLS`), and monthly (`MAX_MONTHLY_AI_CALLS`) usage caps are stored atomically in SQLite (`AiUsageLedgers`) so restarts cannot reset spend limits.
- **Response Caching:** Live Google Search intel results are cached in SQLite (`LiveIntelCaches`) for 7 days, and identical role-matching queries are cached for 24 hours, serving repeat lookups at zero API cost.
- **Rate Limiting & Validation:** Per-user and per-IP sliding-window limits across AI and auth endpoints, strict `AUTH_SECRET` enforcement in production, `HttpOnly`/`SameSite=Lax` JWT session cookies, URL protocol validation, and HTTP security headers (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4)
- **AI & Google Integrations:** `@google/genai` (Gemini Flash-Lite with automatic model fallback, Google Search Grounding), Google OAuth 2.0, Gemini App interview coaching handoff
- **Database & Auth:** Prisma ORM (SQLite for local/pilot; swap `datasource` provider to PostgreSQL for multi-instance production), `jose` JWT sessions, `bcryptjs`

## Local Setup & Deployment

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and populate required values:
   ```bash
   cp .env.example .env
   ```
   Key variables:
   - `DATABASE_URL`: Database connection string (defaults to `file:./dev.db` locally)
   - `AUTH_SECRET`: Strong random string (at least 32 characters; required in production)
   - `GEMINI_API_KEY`: Gemini API key from Google AI Studio
   - `GEMINI_MODEL`: Optional model override (defaults to `gemini-3.5-flash-lite` with automatic fallback)
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google OAuth 2.0 credentials (authorized redirect URI: `${NEXT_PUBLIC_APP_URL}/api/auth/google/callback`)
   - `NEXT_PUBLIC_APP_URL`: Base URL of your deployment (e.g., `http://localhost:3000` or your production HTTPS domain)
   - `MAX_DAILY_AI_CALLS`, `MAX_DAILY_SEARCH_GROUNDING_CALLS`, `MAX_MONTHLY_AI_CALLS`: Optional spend ceiling overrides

3. Initialize the database and sync career toolkit resources:
   ```bash
   npm run db:setup
   ```

4. Run locally or build for production:
   ```bash
   npm run dev
   # or
   npm run build && npm start
   ```
