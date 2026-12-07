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
- Reusable React components

## Technologies
- React.js
- JavaScript
- Tailwind CSS
- Vite
- Express and MongoDB

## Roles and AI task summaries

New public registrations are assigned the `member` role. Members can create,
view, edit, delete, attach files to, and summarize their own tasks. Admins can
manage users and tasks across the application. User management is available
through the authenticated `/api/users` endpoints and is restricted to admins.
Members have read-only access to transactions; only admins can create, edit, or
delete them.

To promote the first account, set its role directly in MongoDB using a trusted
administrative connection:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Configure `OPENAI_API_KEY` in the backend environment to enable task summaries.
Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). The backend keeps the
provider key private and limits each authenticated user to five summary requests
per 15 minutes per server process.

## Run Project

npm install
npm run dev