# Product Backlog: GKR Bank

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

## Other work items (not stories)
* Deploy to Vercel (Sprint 2). PWA, iPhone browser-bar fix, offline page, settings page and layout polish (Sprint 3).
