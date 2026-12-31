# Justice Clock — Bangladesh

> A modern, real-time justice information dashboard and tracking platform for Bangladesh's legal system, built with verified judicial data sources, automated news discovery, and source transparency.

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)](#)
[![Tests](https://img.shields.io/badge/tests-38%20passed-success)](#)
[![License](https://img.shields.io/badge/license-MIT-informational)](#)

---

## Table of Contents
1. [Overview & Mission](#overview--mission)
2. [Verified Data Sources](#verified-data-sources)
3. [Real-Time Data Architecture](#real-time-data-architecture)
4. [Dashboard Features](#dashboard-features)
5. [Data Integrity & Clearance Rate Policy](#data-integrity--clearance-rate-policy)
6. [Security & Access Controls](#security--access-controls)
7. [Installation & Local Setup](#installation--local-setup)
8. [Testing & Verification](#testing--verification)
9. [API Reference](#api-reference)

---

## 1. Overview & Mission

**Justice Clock — Bangladesh** provides public-interest transparency into the caseload dynamics, backlog progression, and disposal velocities of Bangladesh's judiciary.

Unlike conventional static mockups, this platform connects to genuine public disclosures from the higher judiciary, subordinate district courts, and verified national media to present an honest, mathematically sound picture of judicial time elapsed.

---

## 2. Verified Data Sources

Rape statistics are entered by hand in `src/data/rapeStats.ts`. Court statistics are entered by hand in `src/server/judicialStatsService.ts` from official data reported in the press. They do not update automatically. When a new report comes out, update the numbers, the source link and `FIGURES_CHECKED_ON` in that file.

| Figures | Original source | Report used |
| :--- | :--- | :--- |
| Supreme Court filings, disposals and backlog, Jan 1 – Aug 31, 2026 | Supreme Court of Bangladesh | [The Financial Express](https://thefinancialexpress.com.bd/national/supreme-court-clears-nearly-99000-cases-in-first-eight-months-of-2026) |
| Pending cases nationwide and civil/criminal split, Mar 31, 2026 | Law Minister's answer in parliament | [The Daily Star](https://www.thedailystar.net/news/the-parliament-watch/parliament/news/over-46-lakh-cases-pending-across-courts-bangladesh-law-minister-4218096) |
| Yearly filings, disposals and year-end backlog, 2023–2025 | Supreme Court of Bangladesh | Linked in each table row |
| Rapes reported in the news, 2026 | Ain o Salish Kendra | [The Business Standard](https://www.tbsnews.net/bangladesh/638-rape-cases-451-women-face-domestic-violence-2026-ask-1647956) |
| Rape cases filed, 2025 | Police Headquarters | [Share-Net Bangladesh](https://share-netbangladesh.org/32050-2/) |
| How tribunal cases ended, and how long they took | Supreme Court and BRAC study | [BRAC](https://www.brac.net/stay-informed/news/conviction-rate-in-cases-of-violence-against-women-and-children-stands-at-3/) |
| News headlines | RSS feeds of The Daily Star, Prothom Alo and Dhaka Tribune | Fetched every 15 minutes |

---

## 3. Real-Time Data Architecture

The architecture builds on Express, Vite, React 19, and TypeScript with a clean server-side caching and verification layer:

```
┌─────────────────────────────────────────────────────────────┐
│                       Browser Client                        │
│   (React 19 + TypeScript + Tailwind CSS + Lucide Icons)     │
└──────────────┬───────────────────────────────▲──────────────┘
               │ Polling / Auto-refresh        │ JSON API
               ▼                               │
┌──────────────────────────────────────────────┴──────────────┐
│                    Express Backend Server                   │
│   - In-memory Caching Layer (TTL 15–30 mins)                │
│   - Request Timeouts (8000ms AbortController)               │
│   - Rate-Limited Admin Refresh (/api/judicial-stats/refresh)│
│   - SSRF Protection (isSafePublicUrl Validator)             │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
       HTTP/RSS Ingestion              Background Health Probes
               ▼                               ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│   Verified News Feeds        │ │  Official Judicial Portals │
│ - The Daily Star             │ │ - Supreme Court of BD      │
│ - Prothom Alo (EN & BN)      │ │ - Judiciary.gov.bd         │
│ - Dhaka Tribune              │ │ - bdlaws.minlaw.gov.bd     │
└──────────────────────────────┘ └────────────────────────────┘
```

- **Server-Side Caching:** In-memory cache protects external government and media servers from repeated queries while serving fast responses to users.
- **Graceful Fallback:** If news feeds are down, the last fetched articles are shown and marked as cached. If there are none, the site says news is unavailable.
- **No Fabricated Real-Time Effects:** No simulated ticking numbers or random generator scripts are used for judicial case counts.

---

## 4. Dashboard Features

- **Main Clock:** Brass clock with hands on Dhaka time. Whatever is passed to `<MainClock>` as children appears in its centre (`src/components/Hero.tsx`).
- **Case Clocks:** One small clock per published case with a known date. It runs from the incident and stops at the trial court verdict.
- **Rape in Numbers:** Published yearly figures, plus a live count of news reports from the last 24 hours that mention rape.
- **Draft Preview:** With `npm run dev`, open `/?preview=drafts` to see the unpublished researched cases on the page. This is not part of the built site.
- **Theme:** All colours are set once, at the top of `src/index.css`.
- **National Judicial Metric Cards:** View total pending caseloads nationwide (`4.64M`), lower court backlogs, and the 2026 Supreme Court drive metrics (`98,732` disposals, `117.89%` clearance rate).
- **Perspective Switcher:** Seamlessly toggle between Supreme Court 2026 Drive, National Backlog Overview, and Firestore Published Timelines.
- **Court Breakdown:** Case numbers for the Appellate Division, High Court Division and lower courts.
- **Historical Dynamics (2023–2026):** Yearly filings, disposals and year-end backlog for the Appellate and High Court divisions.
- **Live Judicial Media Stream:** Curated news articles from *The Daily Star*, *Prothom Alo*, and *Dhaka Tribune* with direct links to original stories.
- **Data Transparency Section:** Visible cards detailing source names, reporting dates, whether each official website responds, and links to official portals.
- **Asia/Dhaka Live Digital Clock:** Local time in BST (`UTC+06:00`).
- **Bilingual Interface:** Full English and Bengali (`বাংলা`) localization.

---

## 5. Data Integrity & Clearance Rate Policy

1. **Clearance Rate Formula:**
   $$\text{Clearance Rate} = \left(\frac{\text{Cases Disposed}}{\text{New Cases Filed}}\right) \times 100$$
   - A rate **$> 100\%$** indicates that the court disposed of more cases than were filed during the period, successfully reducing its pending backlog.
   - A rate **$< 100\%$** indicates that filings exceeded disposals, increasing the backlog.
   - **Strict Compatibility Rule:** Clearance rates are calculated **only** when numerator (disposals) and denominator (filings) share identical reporting periods and court tiers.
2. **Zero Fabrication Guarantee:** No judicial figures are simulated, interpolated, or guessed. If official numbers are pending gazette release, that status is transparently reported.
3. **Segregated AI Analysis:** AI summaries (Gemini) are strictly restricted to the administrative lead review queue and are never published as official facts or court verdicts.

---

## 6. Security & Access Controls

- **SSRF Protection:** Feed URLs added by admins are resolved and rejected if they, or anything they redirect to, point to a private or reserved address.
- **Rate-Limiting:** Public refresh endpoints include a 30-second cooldown per client to prevent denial-of-service against upstream sources.
- **Zero-Trust Firestore Rules:** Strict Attribute-Based Access Control (ABAC) prevents unauthorized public writes while permitting public reads for published records and private submissions for correction requests.
- **Private Case Notes:** Internal notes are stored in the admin-only `caseNotes` collection, never in public case records.
- **Secret Hygiene:** All API keys (`GEMINI_API_KEY`) reside exclusively in server-side environment variables and are never transmitted to client browsers.

---

## 7. Installation & Local Setup

### Prerequisites
- [Bun](https://bun.sh/) (recommended, v1.2+) or Node.js (v20+)
- Git

### Quickstart

```bash
# 1. Clone the repository
git clone https://github.com/nahianalmubin2006-oss/justice-clock.git
cd justice-clock

# 2. Install dependencies
bun install
# (or: npm install)

# 3. Configure environment variables
cp .env.example .env
# Edit .env and supply your GEMINI_API_KEY (optional for basic viewing)

# 4. Run development server
bun run dev
# (or: npm run dev)

# App will be accessible at http://localhost:3000
```

---

## 8. Testing & Verification

The project includes an automated test suite verifying data normalization, clearance rate mathematics, source transparency, and media parsing:

```bash
# Run unit test suite
npm test
# (or: bun run test)

# Run TypeScript typecheck
bun run lint

# Run production build
bun run build
```

---

## 9. API Reference

### Public Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check, server uptime, and configuration status. |
| `GET` | `/api/judicial-stats` | Judicial summary, court caseloads, and historical trends. |
| `GET` | `/api/judicial-stats/sources` | Live probe status of official data sources. |
| `POST` | `/api/judicial-stats/refresh` | Rate-limited trigger to re-check source statuses and refresh cached news. |
| `GET` | `/api/news/public` | Cached judicial news articles from verified national media. |

Correction requests are written directly to the Firestore `correctionRequests` collection by the browser; there is no server endpoint for them.

### Administrative Endpoints

`POST` endpoints require an administrator's Firebase ID token in the `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/news/discover` | Automated discovery querying news feeds and generating Gemini structured leads. |
| `GET` | `/api/news/sources` | Registry of configured media feeds. |
| `POST` | `/api/news/test-feed` | Test and validate a new RSS feed URL (with SSRF protection). |

---

## License
[MIT](LICENSE) © 2026 Justice Clock Bangladesh
