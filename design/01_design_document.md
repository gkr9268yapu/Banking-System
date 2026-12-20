# Design Document: GKR Bank

All diagrams are in `/design/source` as PNG files with their PlantUML (`.puml`) source. To change a diagram, edit the `.puml` file and run `java -jar plantuml.jar -tpng file.puml`.

## 1. Architecture
![Architecture and deployment](source/09_deployment.png)

The browser (or installed PWA) talks over HTTPS to a Next.js app on Vercel. Server components and API routes query TiDB Cloud with parameterized `mysql2` queries. The service worker only serves an offline page and never stores bank data.

## 2. Use case diagram
![Use case diagram](source/01_use_case.png)

Two actors: Customer and Admin. Money movements include "Confirm with password". Every admin write includes "Write audit log entry".

## 3. Class diagram
![Class diagram](source/02_class.png)

The five entity classes match the five database tables. Service classes group the server logic (login, transfer, QR, admin, cash). The app is written with functions and route handlers rather than classes, so the service classes here show responsibilities, not a literal class hierarchy.

## 4. Sequence diagrams
### 4.1 Login with lockout
![Login sequence](source/03_seq_login.png)

### 4.2 Transfer money
![Transfer sequence](source/04_seq_transfer.png)

### 4.3 Scan QR and pay
![QR sequence](source/05_seq_qr.png)

## 5. Activity diagrams
### 5.1 Login and role routing
![Login activity](source/06_act_login.png)

### 5.2 Transfer money
![Transfer activity](source/07_act_transfer.png)

### 5.3 Admin changes a customer's status
![Admin status activity](source/08_act_admin_status.png)

## 6. Database design (EER diagram)
![EER diagram](source/11_eer_diagram.png)

| Table | Key columns | Notes |
|---|---|---|
| users | user_id, email (unique), role, status | role ADMIN or CUSTOMER; status ACTIVE, BLOCKED, DEACTIVATED, DELETED |
| accounts | account_id, user_id (unique), account_number (unique), balance DECIMAL(15,2), status | one account per user |
| transactions | txn_id, from_account (NULL for deposits), to_account (NULL for withdrawals), amount, type, status | type TRANSFER, QR_PAY, DEPOSIT, WITHDRAW |
| qr_codes | qr_id, account_id (unique), qr_token (unique) | one QR per account |
| admin_audit_log | log_id, admin_id, target_user_id, action, details | one row per admin action |

Relationships: users 1 to 1 accounts; accounts 1 to 1 qr_codes; accounts 1 to many transactions (as sender and as receiver); users 1 to many admin_audit_log (as admin and as target).

## 7. Design decisions and why
| Decision | Reason |
|---|---|
| Money as DECIMAL and text/integer cents | Floating point cannot store 0.10 exactly. |
| `SELECT ... FOR UPDATE` in ascending account id order | Two opposite transfers at once cannot deadlock. |
| Guarded debit `WHERE balance >= ?` | Even if two requests race, the balance can never go negative. |
| JWT in httpOnly cookie, role re-read from DB | JavaScript cannot steal the cookie; blocking a user takes effect at once. |
| QR holds a random token, not an account number | The scanner learns only a name and masked number. |
| Soft delete | Transaction history stays complete. |
| Audit row in the same transaction as the action | An action cannot succeed without being logged. |
