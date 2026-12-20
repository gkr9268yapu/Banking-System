# Requirements Specification: GKR Bank

## 1. Purpose
This document lists what GKR Bank must do (functional requirements) and how well it must do it (non-functional requirements). Every requirement has an ID. The test matrix (`/testing/GKR_Bank_Test_Cases.xlsx`) uses the same IDs, so each requirement can be traced to at least one test.

## 2. Product overview
GKR Bank is a mobile-first web banking application built as a college project. Customers log in, see their balance, send money by account number or by QR code and review their history. Bank staff (admins) manage customers, deposit and withdraw cash and read an audit log. The app runs on Vercel with a TiDB Cloud (MySQL compatible) database and can be installed on a phone as a PWA.

## 3. Elicitation techniques used
| Technique | How it was used in this project | Result |
|---|---|---|
| Document analysis | The project specification and the database schema were read line by line. | The five tables, the status enums and the rule that money is never stored as a float. |
| Prototype and reference review | Existing mobile banking apps were studied for layout and flow. | Bottom-friendly mobile layout, password confirmation before sending money. |
| User stories | Each need was written as "As a ..., I want ..., so that ...". | The 10-story product backlog. |
| Use case modelling | Actors and goals were drawn as a UML use case diagram. | Customer and Admin actors, include and extend relations. |
| Brainstorming | The team listed possible features, then ranked them by risk and value. | Priorities in the backlog (High, Medium). |
| Sprint review feedback | After each sprint the running app was tried hands-on on a laptop and an iPhone. | Fixes such as the iPhone browser-bar bug, the fixed header and sidebar, the copy account number button. |

Interviews and questionnaires were not used because no real bank customers were available. This is listed as a limitation in the report.

## 4. Functional requirements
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

## 5. Non-functional requirements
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

## 6. Constraints and assumptions
* Technology is fixed: Next.js, TypeScript, MySQL compatible database.
* The project is educational. No real money is held and no regulator requirements (for example PCI DSS) are claimed.
* The in-memory rate limiter resets when the serverless function restarts. A shared store such as Redis would fix this and is listed as future work.
