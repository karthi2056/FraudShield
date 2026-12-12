# FraudShield

Intelligent Transaction Risk Monitoring System

## About
FraudShield is a React dashboard designed to monitor financial
transactions and identify suspicious activities.

## Features
- Responsive dashboard
- Transaction monitoring
- Fraud alert display
- Risk overview
- Customer search
- Authenticated live workspace activity and team chat
- Reusable React components

## Technologies
- React.js
- JavaScript
- Tailwind CSS
- Vite
- Express and MongoDB

## Authentication and roles

The login landing page at `/login` links to separate customer and staff sign-in
pages. Public registration always assigns the `customer` role; submitted role
values are ignored. Existing `member` accounts remain supported as customers.
Customers sign in through `/api/auth/login`, while `/api/auth/staff/login`
accepts only active `employee` and `manager` accounts. Existing admins retain
their separate sign-in at `/login/admin` and `/api/auth/admin/login`.

All sessions use the backend's HTTP-only `token` cookie. The frontend Axios
client sends cookies with `withCredentials: true`; configure `CLIENT_ORIGINS`
in the backend environment with the trusted frontend origins outside the
default localhost setup. The authenticated profile is available at
`/api/auth/me`, and `/api/auth/logout` clears the cookie.

Customers are redirected to `/dashboard`, employees to `/employee/dashboard`,
and managers to `/manager/dashboard`. Frontend route guards complement
backend role authorization: employee and manager dashboard APIs are under
`/api/staff/employee/dashboard` and `/api/staff/manager/dashboard`.

### Customer registration and demo customers

Public registration at `/register` creates customer accounts only. It validates
the name, email, mobile number, password, and password confirmation on the
backend, hashes the password, and sends the customer to `/login/customer` after
success. Email and mobile values must be unique.

To seed the two local demo customers on Windows, configure the existing backend
`.env` file with `DEMO_CUSTOMER_ONE_PASSWORD` and
`DEMO_CUSTOMER_TWO_PASSWORD` (choose local development passwords; do not commit
the `.env` file), then run:

```cmd
cd /d D:\FruadWatch\backend
npm run seed:demo
```

The script creates missing customer records and, when needed, their records
using the existing `BankAccount` schema. It does not overwrite existing
passwords or account balances and refuses to run when `NODE_ENV=production`.
The demo emails are `user1@fraudshield.demo` and
`user2@fraudshield.demo`; their UPI IDs are `user1@fraudshield` and
`user2@fraudshield`, with initial balances of ₹10,000 and ₹5,000 respectively.

Staff accounts must be created or assigned by an administrator through the
authenticated, admin-only `/api/users` endpoints. Those endpoints support the
`customer`, `employee`, and `manager` roles and account activation status.
Public registration cannot create staff accounts. Existing admins can manage
users and tasks across the application. Customers can create, view, edit,
delete, attach files to, and summarize their own tasks. Customers have
read-only access to transactions; only admins can create, edit, or delete them.

To promote the first account, set its role directly in MongoDB using a trusted
administrative connection:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Configure `GROQ_API_KEY` in the backend environment to use Groq for task
summaries and AI Help in Settings. Optionally set `GROQ_MODEL` (defaults to
`openai/gpt-oss-120b`). Alternatively, configure `OPENAI_API_KEY` and
optionally `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Groq is used when both
provider keys are configured. Keep provider keys in the backend environment,
never in frontend code. The backend limits each authenticated user to five
requests per AI feature per 15 minutes per server process. Do not include
sensitive customer or payment data in AI Help messages.

## Run Project

Install dependencies in both applications:

```sh
cd backend
npm install
npm run dev
```

In another terminal:

```sh
cd FraudShield
npm install
npm run dev
```

The workspace feed and chat are shared by authenticated customer, legacy
member, and administrator accounts; employee and manager accounts cannot access
these customer workspace APIs. Socket.IO uses the existing HTTP-only `token`
cookie for authentication. Activity and chat history are stored in MongoDB;
Winston audit records are written to `backend/logs/audit.log` and do not
include chat message content.