# Rait Library System

A digital library management system for RAIT: catalog books, track borrowing and returns, calculate fines, accept UPI payments, and give librarians a dashboard.

## Features

- Book catalog (list / add books)
- Borrow and return transactions
- Automatic fine calculation for late returns
- UPI payment creation and verification
- Transaction history and fine payment
- JWT-protected API
- React + TypeScript dashboard

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Create React App), TypeScript |
| Backend | Node.js + Express, Mongoose, JWT, bcrypt |
| Database | MongoDB |
| Payments | UPI |

## Project structure

```
backend/
  server.js          Express API
  models/            Book, Transaction, Payment
frontend/
  src/               React + TypeScript app
```

## API

| Route | Purpose |
|---|---|
| `GET /api/health` | Service health |
| `GET /api/books` / `POST /api/books` | List / add books |
| `GET /api/transactions` | Transaction history |
| `POST /api/transactions/borrow` | Borrow a book |
| `POST /api/transactions/return/:id` | Return a book |
| `POST /api/payments/create-upi` | Create a UPI payment |
| `POST /api/payments/verify` | Verify a payment |
| `PUT /api/transactions/:id/pay-fine` | Pay a fine |

## Getting started

### Backend

```bash
cd backend
npm install
cp .env.example .env        # fill in your values
npm run dev                # nodemon server.js
```

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | API port |
| `JWT_SECRET` | Secret used to sign auth tokens |

### Frontend

```bash
cd frontend
npm install
npm start                  # http://localhost:3000
```

## Security notes

- The database URI and JWT secret were previously committed. They have been removed from the repository going forward, but they remain in Git history: **rotate both**.
- Never commit `.env` files.

## License

Private project. All rights reserved.
