# Stakeholder Analysis: GKR Bank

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

## Power and interest grid
* **Manage closely (high influence, high interest):** product owner, developers, instructor.
* **Keep satisfied:** admins and auditors, because their needs shape the admin and audit features.
* **Keep informed:** customers, tester.
* **Monitor:** hosting providers.

## Conflicts between stakeholders
* Customers want fast, simple transfers, while auditors and admins want controls (password confirmation, audit log, lockouts). The project chose password confirmation on every money movement and kept the screen to four fields so security does not cost much speed.
* The instructor wants visible process evidence (commits, board history), while the developers want to code. The team agreed to write short, clear commit messages and to update the board at the end of each work session.
