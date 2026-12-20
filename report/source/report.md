::: {custom-style="Title"}
GKR Bank: Agile Project Plan, Requirements, Design and Test Report
:::

[Student name(s)]{.mark}

[Course name and number]{.mark}

[Instructor name]{.mark}

December 20, 2026

Repository: https://github.com/gkr9268yapu/Banking-System

Live application: https://bankingsystemgkr.vercel.app

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

# Introduction

GKR Bank is a mobile-first web banking application. Customers can log in, see their balance, send money by account number or by scanning a QR code, and review their history. Admins create and control customer accounts, deposit and withdraw cash, and read an audit log. The app runs on Vercel with a TiDB Cloud database and installs on a phone as a progressive web app.

This report covers the Software Project Management side of the project. It shows how the work was planned as a product backlog and sprints, what was required of the system, how it was designed in UML and an EER diagram, how it was tested, and how the files were kept under version control. The coding itself was finished first, in late October 2026. The planning, documentation and testing artifacts were completed afterward, which means some of the process evidence is reconstructed. Each place where that matters is marked.

# Scope

**In scope.** Secure login and logout; customer dashboard; transfers by account number; transaction history; QR payments; admin customer management; admin cash deposit and withdrawal; admin dashboard and audit log; password change and admin password reset; installable PWA with an offline page.

**Out of scope.** Real payment networks, interest, loans, cards, currency conversion, email or SMS notifications, regulatory compliance, and a shared rate-limit store. The planned customer support page (story US-10) is in the backlog but is not built.

**Assumptions.** Users are customers and staff of a fictional bank. No real money is stored. The free tiers of Vercel and TiDB Cloud are enough.

# Team Roles

Five roles were defined for the project. In a team of two or three, one person holds more than one role.

| Role | Responsibility | Person |
|---|---|---|
| Product Owner | Orders the backlog and accepts finished stories | [Name 1]{.mark} |
| Scrum Master / Project Manager | Keeps the board current and removes blockers | [Name 2]{.mark} |
| Developer | Designs and codes the features | [Name 1, Name 2]{.mark} |
| Tester / QA | Writes and runs the test cases | [Name 3 or the developers]{.mark} |
| Documentation lead | Report, UML diagrams, repository structure | [Name 3 or Name 2]{.mark} |

# Project Management

## Product backlog


Story points use the Fibonacci-like scale 1, 2, 3, 5, 8. Priority uses MoSCoW-like High, Medium, Low. Total: **60 points**; **52 points done (87%)**, 8 points planned.

| ID | User story | Acceptance criteria (short) | Points | Priority | Sprint | Status |
|---|---|---|---|---|---|---|
| US-01 | As a user, I want to log in and out securely so that only I can use my account. | Valid login opens the right dashboard; wrong login gives one generic message; 5 failures lock for 15 minutes; blocked users refused. | 3 | High | 1 | Done |
| US-02 | As a customer, I want a dashboard with my balance and recent activity so that I see my money at a glance. | Balance, last transactions and charts render; account number can be copied. | 5 | High | 1 | Done |
| US-03 | As a customer, I want to send money to an account number so that I can pay people. | Needs password; refuses low balance, bad receiver, own account; atomic. | 8 | High | 1 | Done |
| US-04 | As a customer, I want to see and filter my transactions so that I can check what happened. | List with type, amount, date; filters work. | 5 | High | 1 | Done |
| US-05 | As a customer, I want to pay by scanning a QR code so that I do not type account numbers. | My QR page; scanner shows name and masked account; pay with password. | 8 | Medium | 2 | Done |
| US-06 | As an admin, I want to manage customers so that I can create, search and control accounts. | Create, search, block, unblock, deactivate, reactivate, soft delete; each audited. | 8 | High | 2 | Done |
| US-07 | As an admin, I want to deposit and withdraw cash so that balances match the counter. | Deposit and withdraw with audit row; withdraw never exceeds balance. | 5 | High | 2 | Done |
| US-08 | As an admin, I want a dashboard and an audit log so that I can see activity and accountability. | Totals, all transactions, audit list. | 5 | Medium | 2 | Done |
| US-09 | As a user, I want to change my password, and as an admin I want to reset a customer's password, so that lost passwords can be fixed. | Current password needed; admin confirms own password; audited. | 5 | Medium | 3 | Done |
| US-10 | As a customer, I want a support page with bank details, feedback and problem reports so that I can get help. | Contact and bank details page; feedback form; report form; admin can read them. | 8 | Medium | 4 | To Do |

#### Other work items (not stories)
* Deploy to Vercel (Sprint 2). PWA, iPhone browser-bar fix, offline page, settings page and layout polish (Sprint 3).

## Sprint plan


> **Date note.** Sprints 1 to 3 were reconstructed after the fact. The Git history starts on 24 Oct 2026 and ends on 29 Oct 2026 (the code was first committed after Sprint 1 and 2 work existed locally), so the sprint dates come from the order in which features were built, not from commit dates alone. Hour estimates are rough team estimates. Sprint 4 is planned and has not started. Dates are team estimates, not timesheets.

### Roles
| Role | Responsibility | Person |
|---|---|---|
| Product Owner | Orders the backlog, accepts stories | [Name 1]{.mark} |
| Scrum Master / Project Manager | Runs the board, removes blockers | [Name 2]{.mark} |
| Developer | Builds features | [Name 1, Name 2]{.mark} |
| Tester / QA | Test cases, defects | [Name 3 or the developers]{.mark} |
| Documentation lead | Report, UML, repo structure | [Name 3 or Name 2]{.mark} |

### Sprint 1: Core banking (18 Oct to 21 Oct 2026), goal: a customer can log in, see money and send money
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

### Sprint 2: QR, admin and deployment (22 Oct to 24 Oct 2026)
Stories US-05, US-06, US-07, US-08 (26 points, done) and deployment to Vercel (first commit "ready for vercel", 24 Oct).

### Sprint 3: Mobile polish and passwords (25 Oct to 29 Oct 2026)
Story US-09 (5 points, done) plus PWA manifest and icons, iPhone browser-bar fix (26 Oct), offline page and settings page (27 Oct), settings fixes (27 and 29 Oct), admin reset of customer password (29 Oct).

### Sprint 4 (planned): Documentation, testing and support page (20 Dec 2026 to 3 Jan 2027)
Documentation and UML (20 to 22 Dec), test cases and UAT (22 to 25 Dec), US-10 customer support page (26 Dec to 2 Jan, needs approval of new database tables).

### Velocity and burn-down
| Sprint | Points done |
|---|---|
| 1 | 21 |
| 2 | 26 |
| 3 | 5 |
| Total | 52 of 60 |

### Retrospective summary
* **Went well:** small stories, a shared spec, atomic transfers tested early.
* **Went badly:** the iPhone browser-bar bug found late; commit messages had typos and some were vague ("Fixing the setting page error" five times).
* **Action:** write one-line, specific commit messages and test on a real phone at the end of every sprint.

## Gantt chart


![Gantt chart](design/source/10_gantt.png){width=6in}

Sprints 1 to 3 are reconstructed (see the date note in the sprint plan). Sprint 4 is planned. An editable PlantUML version is in `source/10_gantt.puml`. If the course requires an external tool, import the dates from `project-management/trello_cards.csv` into TeamGantt, GanttProject or Excel.

## Trello board

The board layout and card list are in Section "Trello Board" and in the project-management folder.

# Requirements


### 1. Purpose
This document lists what GKR Bank must do (functional requirements) and how well it must do it (non-functional requirements). Every requirement has an ID. The test matrix (`testing/GKR_Bank_Test_Cases.xlsx`) uses the same IDs, so each requirement can be traced to at least one test.

### 2. Product overview
GKR Bank is a mobile-first web banking application built as a college project. Customers log in, see their balance, send money by account number or by QR code and review their history. Bank staff (admins) manage customers, deposit and withdraw cash and read an audit log. The app runs on Vercel with a TiDB Cloud (MySQL compatible) database and can be installed on a phone as a PWA.

### 3. Elicitation techniques used
| Technique | How it was used in this project | Result |
|---|---|---|
| Document analysis | The project specification and the database schema were read line by line. | The five tables, the status enums and the rule that money is never stored as a float. |
| Prototype and reference review | Existing mobile banking apps were studied for layout and flow. | Bottom-friendly mobile layout, password confirmation before sending money. |
| User stories | Each need was written as "As a ..., I want ..., so that ...". | The 10-story product backlog. |
| Use case modelling | Actors and goals were drawn as a UML use case diagram. | Customer and Admin actors, include and extend relations. |
| Brainstorming | The team listed possible features, then ranked them by risk and value. | Priorities in the backlog (High, Medium). |
| Sprint review feedback | After each sprint the running app was tried hands-on on a laptop and an iPhone. | Fixes such as the iPhone browser-bar bug, the fixed header and sidebar, the copy account number button. |

Interviews and questionnaires were not used because no real bank customers were available. This is listed as a limitation in the report.

### 4. Functional requirements
| ID | Requirement | Story | Priority |
|---|---|---|---|
| FR-AUTH-01 | The system shall let a user log in with email and password and create an 8 hour session stored in an httpOnly cookie. | US-01 | High |
| FR-AUTH-02 | A failed login shall show one generic message, whether the email or the password was wrong. | US-01 | High |
| FR-AUTH-03 | Users whose status is BLOCKED, DEACTIVATED or DELETED shall not get a session. | US-01 | High |
| FR-AUTH-04 | After login an admin shall go to the admin dashboard and a customer to the customer dashboard. | US-01 | High |
| FR-AUTH-05 | A customer shall not be able to open admin pages. | US-01 | High |
| FR-DSH-01 | The customer dashboard shall show balance, recent transactions and charts. | US-02 | High |
| FR-DSH-02 | The customer shall be able to copy their account number with one tap. | US-02 | Low |
| FR-HIS-01 | The customer shall be able to list and filter their transactions. | US-04 | High |
| FR-TRF-01 | A customer shall be able to transfer money to another account by its 10 digit number. | US-03 | High |
| FR-TRF-02 | Amounts shall be above 0, have at most 2 decimals and at most 13 whole digits. | US-03 | High |
| FR-TRF-03 | A transfer shall require the sender's password. | US-03 | High |
| FR-TRF-04 | A transfer shall be refused when the balance is too low. | US-03 | High |
| FR-TRF-05 | A transfer to an unknown or non-ACTIVE account shall be refused. | US-03 | High |
| FR-TRF-06 | A transfer to the sender's own account shall be refused. | US-03 | Medium |
| FR-QR-01 | Each account shall have a QR code that holds `BANKPAY:<token>`. The scanner shall see only the name and the masked account number. | US-05 | Medium |
| FR-QR-02 | The QR text shall be validated before it is used. | US-05 | Medium |
| FR-QR-03 | A customer shall be able to pay by scanning a QR code, with an amount and password. | US-05 | Medium |
| FR-ADM-01 | Only ADMIN users shall be able to call admin pages and APIs. | US-06 | High |
| FR-ADM-02 | The admin shall be offered only the status actions that fit the customer's current status. | US-06 | High |
| FR-ADM-03 | Every admin action shall write one row to the audit log in the same database transaction. | US-06, US-08 | High |
| FR-ADM-04 | The admin shall be able to search and filter customers, ignoring letter case. | US-06 | Medium |
| FR-ADM-05 | The admin shall be able to create a customer (user, account and QR code together). | US-06 | High |
| FR-CSH-01 | The admin shall be able to deposit cash into a customer's account. | US-07 | High |
| FR-CSH-02 | The admin shall be able to withdraw cash, but never more than the balance. | US-07 | High |
| FR-AUD-01 | The admin shall be able to read the audit log and all transactions. | US-08 | Medium |
| FR-PWD-01 | Any user shall be able to change their own password after giving the current one. | US-09 | Medium |
| FR-PWD-02 | An admin shall be able to reset a customer's password after confirming their own password. | US-09 | Medium |
| FR-VAL-01 | Every API shall validate its input before touching the database. | all | High |
| FR-SUP-01 | (Planned, US-10) A customer shall be able to read bank contact details, send feedback and report a problem. | US-10 | Medium |

### 5. Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-SEC-01 | Security | Sessions shall be signed JWTs (HS256) with a secret of at least 32 characters, kept in an environment variable and never in the code. |
| NFR-SEC-02 | Security | Passwords shall be stored only as bcrypt hashes and never be logged. |
| NFR-SEC-03 | Security | After 5 failed passwords the action shall be locked for 15 minutes. |
| NFR-SEC-04 | Security | Logging out shall end the session. The role and status shall be re-read from the database on each request. |
| NFR-SEC-05 | Security | All database queries shall be parameterized. |
| NFR-REL-01 | Reliability | A transfer shall be atomic: either every step is saved or none is. Rows shall be locked in ascending account id order to avoid deadlocks. |
| NFR-REL-02 | Data integrity | Money shall be stored as DECIMAL(15,2) and handled as text or integer cents, never as a floating point number. |
| NFR-REL-03 | Data integrity | Users shall be soft deleted (status DELETED) so history is kept. |
| NFR-UX-01 | Usability | Every page shall work at phone width with no sideways scroll. |
| NFR-UX-02 | Usability | The header and sidebar shall stay fixed while the content scrolls. |
| NFR-PWA-01 | Availability | When there is no network the app shall show an offline page and shall not cache any bank data. |
| NFR-PWA-02 | Portability | The app shall be installable on iPhone and Android and open without the browser bar. |
| NFR-PERF-01 | Performance | Normal pages should respond in under 2 seconds on a typical mobile connection (target, not yet measured). |

### 6. Constraints and assumptions
* Technology is fixed: Next.js, TypeScript, MySQL compatible database.
* The project is educational. No real money is held and no regulator requirements (for example PCI DSS) are claimed.
* The in-memory rate limiter resets when the serverless function restarts. A shared store such as Redis would fix this and is listed as future work.


## Stakeholder analysis


| Stakeholder | Role in the project | Main interest | Influence | Interest | How they are involved |
|---|---|---|---|---|---|
| Product owner / team lead | Decides what is built and in which order | A working, demonstrable app | High | High | Owns the backlog; accepts stories at sprint review |
| Developer(s) | Design and code the app | Clean, working code; manageable workload | High | High | Daily work; sprint planning and review |
| Tester / QA | Writes and runs test cases | Clear requirements and a stable build | Medium | High | Test matrix, defect reports |
| Course instructor | Assesses the project | Evidence of Agile practice and sound documentation | High | High | Reviews GitHub repo, Trello board and report |
| Bank customers (end users) | Send money, check balance | Safe, fast, easy to use on a phone | Low (as individuals) | High | UAT, feedback after each sprint |
| Bank staff / admins | Manage customers and cash | Accurate controls and a clear audit trail | Medium | High | Admin stories, UAT |
| Hosting providers (Vercel, TiDB Cloud) | Run the app and database | Fair use of free tiers | Low | Low | Keep informed through usage limits |
| Auditors / compliance (assumed) | Check who did what | A complete audit log | Medium | Medium | Read the audit log |

### Power and interest grid
* **Manage closely (high influence, high interest):** product owner, developers, instructor.
* **Keep satisfied:** admins and auditors, because their needs shape the admin and audit features.
* **Keep informed:** customers, tester.
* **Monitor:** hosting providers.

### Conflicts between stakeholders
* Customers want fast, simple transfers, while auditors and admins want controls (password confirmation, audit log, lockouts). The project chose password confirmation on every money movement and kept the screen to four fields so security does not cost much speed.
* The instructor wants visible process evidence (commits, board history), while the developers want to code. The team agreed to write short, clear commit messages and to update the board at the end of each work session.


# Design


All diagrams are in `/design/source` as PNG files with their PlantUML (`.puml`) source. To change a diagram, edit the `.puml` file and run `java -jar plantuml.jar -tpng file.puml`.

### 1. Architecture
![Architecture and deployment](design/source/09_deployment.png){width=6in}

The browser (or installed PWA) talks over HTTPS to a Next.js app on Vercel. Server components and API routes query TiDB Cloud with parameterized `mysql2` queries. The service worker only serves an offline page and never stores bank data.

### 2. Use case diagram
![Use case diagram](design/source/01_use_case.png){width=4.6in}

Two actors: Customer and Admin. Money movements include "Confirm with password". Every admin write includes "Write audit log entry".

### 3. Class diagram
![Class diagram](design/source/02_class.png){width=6.5in}

The five entity classes match the five database tables. Service classes group the server logic (login, transfer, QR, admin, cash). The app is written with functions and route handlers rather than classes, so the service classes here show responsibilities, not a literal class hierarchy.

### 4. Sequence diagrams
#### 4.1 Login with lockout
![Login sequence](design/source/03_seq_login.png){width=6in}

#### 4.2 Transfer money
![Transfer sequence](design/source/04_seq_transfer.png){width=6in}

#### 4.3 Scan QR and pay
![QR sequence](design/source/05_seq_qr.png){width=6in}

### 5. Activity diagrams
#### 5.1 Login and role routing
![Login activity](design/source/06_act_login.png){width=3.0in}

#### 5.2 Transfer money
![Transfer activity](design/source/07_act_transfer.png){width=2.6in}

#### 5.3 Admin changes a customer's status
![Admin status activity](design/source/08_act_admin_status.png){width=2.6in}

### 6. Database design (EER diagram)
![EER diagram](design/source/11_eer_diagram.png){width=6.3in}

| Table | Key columns | Notes |
|---|---|---|
| users | user_id, email (unique), role, status | role ADMIN or CUSTOMER; status ACTIVE, BLOCKED, DEACTIVATED, DELETED |
| accounts | account_id, user_id (unique), account_number (unique), balance DECIMAL(15,2), status | one account per user |
| transactions | txn_id, from_account (NULL for deposits), to_account (NULL for withdrawals), amount, type, status | type TRANSFER, QR_PAY, DEPOSIT, WITHDRAW |
| qr_codes | qr_id, account_id (unique), qr_token (unique) | one QR per account |
| admin_audit_log | log_id, admin_id, target_user_id, action, details | one row per admin action |

Relationships: users 1 to 1 accounts; accounts 1 to 1 qr_codes; accounts 1 to many transactions (as sender and as receiver); users 1 to many admin_audit_log (as admin and as target).

### 7. Design decisions and why
| Decision | Reason |
|---|---|
| Money as DECIMAL and text/integer cents | Floating point cannot store 0.10 exactly. |
| `SELECT ... FOR UPDATE` in ascending account id order | Two opposite transfers at once cannot deadlock. |
| Guarded debit `WHERE balance >= ?` | Even if two requests race, the balance can never go negative. |
| JWT in httpOnly cookie, role re-read from DB | JavaScript cannot steal the cookie; blocking a user takes effect at once. |
| QR holds a random token, not an account number | The scanner learns only a name and masked number. |
| Soft delete | Transaction history stays complete. |
| Audit row in the same transaction as the action | An action cannot succeed without being logged. |


# Testing Summary

The full test matrix is in `testing/GKR_Bank_Test_Cases.xlsx`. It has 83 test cases at four levels, each with an ID, objective, technique, input, expected result, actual result and status. The requirement and story each test covers are on the Traceability sheet.

| Level | Cases | Pass | Verified in development | Not yet run |
|---|---|---|---|---|
| Unit | 40 | 40 | 0 | 0 |
| Integration | 18 | 0 | 9 | 9 |
| System | 13 | 0 | 5 | 8 |
| UAT | 12 | 0 | 0 | 12 |
| Total | 83 | 40 | 14 | 29 |

**Unit tests (40).** These were run for this report with `npx tsx testing/unit/run_unit_tests.ts` against the pure logic in `lib/`: money parsing, input validators, QR parsing, password rules, admin action rules, the rate limiter, JWT handling, bcrypt hashing and chart helpers. All 40 passed. The raw output is in `testing/unit/unit_results.json`. The tests use equivalence partitioning and boundary values, for example 72 and 73 bytes for the password limit, one cent for the smallest amount, and 13 and 14 digits for the largest amount.

**Integration and system tests.** Fourteen cases were observed while the app was being built, using a simulated database instead of the live one. They are labeled "Verified in dev" and should be repeated on the live site before they count as passes. The other 15 have not been run. Their Actual column is empty on purpose, because filling it in without running them would be false evidence.

**UAT.** Twelve task-based scenarios are written for real users on the live site. None has been run yet. Each should be run with at least two people on a phone, and the result and comments recorded in the sheet.

**What the unit tests found.** None of the 40 cases failed. That shows the validators match the written rules. It does not show the whole system is correct, because the unit tests do not touch the database, the browser or the network.

# Version Control

The code is in the GitHub repository `gkr9268yapu/Banking-System`. The history has 13 commits on a single branch (`main`) from October 24 to October 29, 2026.

![GitHub file list with commit messages](report/github_commits.png){width=6in}

| Date | Commit message (as written) | What changed |
|---|---|---|
| Oct 24 | first commit; ready for vercel; Delete .env.example | Initial app, deployment setup, removal of the example env file |
| Oct 24 | Merge branch 'main' | Merge of remote and local main |
| Oct 26 | Solution of the web app in Iphone browser (2 commits) | PWA manifest, icons, iOS metadata |
| Oct 27 | End satge of polish and setting page with load page when ofline; Fixing the setting page error (2 commits) | Settings page, service worker offline page |
| Oct 29 | Fixing the setting page error (3 commits) | Settings fixes |
| Oct 29 | Adding the new features of chnaging password from admin | Admin reset of customer password |

**Honest assessment.** The history shows steady work, but it falls short of the assignment in four ways. There is only one branch. There is no pull request. Several messages repeat ("Fixing the setting page error" appears five times) and three contain typos. The documentation commits are not yet in the repository. The pack that came with this report fixes the last gap: `GIT_INSTRUCTIONS.md` gives the commands to create the branch `docs/project-documentation`, make five separate commits with clear messages, push, and open and merge a pull request. The pull request cannot be created from outside GitHub, so it has to be done by the team and screenshotted.

**Folder structure.** `/requirements`, `/design`, `/testing`, `/project-management` and `/report`, next to the application code.

# Trello Board

The board layout, labels, card list and the steps for taking screenshots are in `project-management/03_trello_board_guide.md` and `trello_cards.csv`. Screenshots of the real board must be inserted here after the board is built:

[Insert Trello board screenshot]{.mark}

[Insert Trello card and activity screenshot]{.mark}

# Limitations and Lessons Learned

1. Sprints 1 to 3 were planned after the code existed, so story points and dates are estimates made in hindsight. A real Agile team would estimate before building.
2. No interviews or surveys were done, so requirements come from the specification, reference apps and hands-on feedback only.
3. The integration, system and UAT results are mostly not yet executed. The matrix is ready to run.
4. The login rate limiter lives in server memory. On a serverless host it resets when the function restarts, so a production system would need a shared store.
5. Testing on a real iPhone found a bug (the browser bar stayed visible) that desktop testing could not. Sprint reviews should always include a real device.

# Conclusion

GKR Bank delivers nine of ten planned stories (52 of 60 points). The documentation links each requirement to a story and a test, the UML and EER diagrams match the code and the database, and 40 unit tests run and pass. The work that remains is practical: build the Trello board, run the integration, system and UAT tests on the live site, merge the documentation through a pull request, and build story US-10.

# References

Cohn, M. (2004). *User stories applied: For agile software development*. Addison-Wesley.

Object Management Group. (2017). *Unified Modeling Language specification, version 2.5.1*. https://www.omg.org/spec/UML/2.5.1

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. https://scrumguides.org/scrum-guide.html

[Add the course textbook here in APA 7 format.]{.mark}
