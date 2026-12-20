# Sprint Plan: GKR Bank

> **Date note.** Sprints 1 to 3 were reconstructed after the fact. The Git history starts on 24 Oct 2026 and ends on 29 Oct 2026 (the code was first committed after Sprint 1 and 2 work existed locally), so the sprint dates come from the order in which features were built, not from commit dates alone. Hour estimates are rough team estimates. Sprint 4 is planned and has not started. Dates are team estimates, not timesheets.

## Roles
| Role | Responsibility | Person |
|---|---|---|
| Product Owner | Orders the backlog, accepts stories | **[Name 1]** |
| Scrum Master / Project Manager | Runs the board, removes blockers | **[Name 2]** |
| Developer | Builds features | **[Name 1, Name 2]** |
| Tester / QA | Test cases, defects | **[Name 3 or the developers]** |
| Documentation lead | Report, UML, repo structure | **[Name 3 or Name 2]** |

## Sprint 1: Core banking (18 Oct to 21 Oct 2026), goal: a customer can log in, see money and send money
| Task | Story | Role | Estimate | Deadline | Status |
|---|---|---|---|---|---|
| Create DB schema (5 tables) and seed data | US-01 | Developer | 3 h | 18 Oct | Done |
| Project setup (Next.js, TypeScript, Tailwind, env vars) | US-01 | Developer | 2 h | 18 Oct | Done |
| Login API, bcrypt, JWT cookie, rate limit | US-01 | Developer | 5 h | 19 Oct | Done |
| Route guard (proxy.ts) and role redirect | US-01 | Developer | 2 h | 19 Oct | Done |
| Customer dashboard with charts | US-02 | Developer | 6 h | 20 Oct | Done |
| Transfer API with atomic transaction | US-03 | Developer | 6 h | 20 Oct | Done |
| Transfer form and receiver lookup | US-03 | Developer | 4 h | 21 Oct | Done |
| Transaction history with filters | US-04 | Developer | 4 h | 21 Oct | Done |
| Sprint 1 review and retrospective | all | Scrum Master | 1 h | 21 Oct | Done |
**Committed 21 points, completed 21 (velocity 21).**

## Sprint 2: QR, admin and deployment (22 Oct to 24 Oct 2026)
Stories US-05, US-06, US-07, US-08 (26 points, done) and deployment to Vercel (first commit "ready for vercel", 24 Oct).

## Sprint 3: Mobile polish and passwords (25 Oct to 29 Oct 2026)
Story US-09 (5 points, done) plus PWA manifest and icons, iPhone browser-bar fix (26 Oct), offline page and settings page (27 Oct), settings fixes (27 and 29 Oct), admin reset of customer password (29 Oct).

## Sprint 4 (planned): Documentation, testing and support page (20 Dec 2026 to 3 Jan 2027)
Documentation and UML (20 to 22 Dec), test cases and UAT (22 to 25 Dec), US-10 customer support page (26 Dec to 2 Jan, needs approval of new database tables).

## Velocity and burn-down
| Sprint | Points done |
|---|---|
| 1 | 21 |
| 2 | 26 |
| 3 | 5 |
| Total | 52 of 60 |

## Retrospective summary
* **Went well:** small stories, a shared spec, atomic transfers tested early.
* **Went badly:** the iPhone browser-bar bug found late; commit messages had typos and some were vague ("Fixing the setting page error" five times).
* **Action:** write one-line, specific commit messages and test on a real phone at the end of every sprint.
