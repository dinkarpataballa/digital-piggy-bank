# Digital Piggy Bank

**Teaching kids the value of money — one virtual coin at a time.**

Digital Piggy Bank is a family-friendly web app that helps parents teach their children about saving, spending, and managing money. Instead of handing kids a physical piggy bank they'll eventually smash open, this app gives them a real dashboard to watch their savings grow — complete with buckets, interest, and spending controls.

Because financial literacy shouldn't start at 18.

## Why This Exists

Most kids learn about money the hard way — by not having any. Digital Piggy Bank flips that script by giving families a shared space where:

- **Parents** can set up allowances, configure interest rates, and monitor spending
- **Kids** can see their money grow, move funds between savings buckets, and learn that spending has trade-offs

No real money moves through the app. It's a safe, educational sandbox for building financial habits early.

## Features

- **Family Accounts** — One parent signs up, invites children to join the family
- **Savings Buckets** — Kids can create named buckets (e.g., "New Bike", "College Fund") and allocate money
- **Recurring Deposits** — Automate allowances with scheduled deposits
- **Interest Engine** — Configure interest rates so kids can watch compound growth in action
- **Spending Tracking** — Kids log spending and parents can review the full history
- **Transaction History** — Complete audit trail for both parents and children
- **Role-Based Access** — Parents and children see different dashboards tailored to their needs
- **Secure Auth** — Firebase authentication with email/password, password reset, and JWT tokens

## Tech Stack

| Layer     | Technology                              |
| --------- | --------------------------------------- |
| Frontend  | React 19, React Router, Tailwind CSS 4  |
| Backend   | Node.js, Express                        |
| Database  | SQLite (via better-sqlite3)             |
| Auth      | Firebase Auth + JWT                     |
| Tooling   | Vite, ESLint, Zod (validation)          |
| Jobs      | node-cron (recurring deposits, interest)|

## Project Structure

```
digital-piggy-bank/
├── client/                # React frontend
│   └── src/
│       ├── api/           # API client modules
│       ├── components/    # Reusable UI components
│       ├── context/       # Auth context provider
│       ├── layouts/       # Parent & child layouts
│       └── pages/         # Route pages (parent/ & child/)
├── server/                # Express backend
│   └── src/
│       ├── db/            # SQLite connection & migrations
│       ├── jobs/          # Cron jobs (interest, recurring)
│       ├── middleware/     # Auth, validation, error handling
│       ├── routes/        # API route handlers
│       ├── services/      # Business logic layer
│       └── utils/         # Helpers (email, JWT, errors)
└── data/                  # SQLite database files
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project (for authentication)

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/dinkarpataballa/digital-piggy-bank.git
   cd digital-piggy-bank
   ```

2. **Install dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Configure environment variables**

   Create `.env` files in both `server/` and `client/` with your Firebase credentials and other config.

4. **Run the app**
   ```bash
   # Terminal 1 — Backend
   cd server && npm run dev

   # Terminal 2 — Frontend
   cd client && npm run dev
   ```

## License

MIT

## Author

Built by [Dinkar Pataballa](https://github.com/dinkarpataballa)
