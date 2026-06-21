# CineBook - Movie Ticket Reservation App

A full-stack movie ticket booking application built with React, Node.js/Express, and MongoDB.

## Tech Stack

**Frontend:** React + TypeScript, Vite, Tailwind CSS, Redux Toolkit, React Router  
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT Auth  
**Concurrency:** Redis distributed locking with in-memory fallback

## Features

### Level 1 (Core)
- **Home Page** — Scrollable movie lists (Now Showing / Coming Soon), theatre listings with pricing, bottom navigation
- **Movie Details** — Banner, poster, description, formats (2D/3D/IMAX), cast, genres
- **Scheduling** — Horizontal date selector, format filter, theatre-grouped time slots
- **Seat Selection** — 13×12 grid (A–M × 1–12), interactive states (Available/Selected/Occupied), curved screen indicator
- **Dynamic Pricing** — Real-time price calculation with booking fee (₹30) + convenience fee (₹25)
- **Booking Summary** — Ticket breakdown, seat list, total calculation
- **Booking History** — Active/cancelled bookings, mock QR codes, cancel functionality
- **Redux + LocalStorage** — Persistent state across page refreshes

### Level 2 (Advanced)
- **JWT Authentication** — Sign up/login with token-based auth, protected routes
- **Simulated Payment Gateway** — Card/UPI forms with validation, success/failure states
- **Distributed Locking** — Redis-based seat locking with automatic in-memory fallback
- **ACID Transactions** — MongoDB sessions for atomic seat allocation + booking creation
- **Booking Cancellation** — Transactional seat release back to available pool

## Project Structure

```
upaay/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route pages
│   │   ├── store/           # Redux slices & store config
│   │   ├── services/        # Axios API client
│   │   ├── hooks/           # Custom React hooks
│   │   ├── App.tsx          # Router setup
│   │   └── main.tsx         # Entry point
│   └── package.json
├── server/                  # Express backend
│   ├── config/              # DB connection
│   ├── middleware/           # Auth, error handler
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API routes
│   ├── services/            # Lock service
│   ├── server.js            # Entry point
│   ├── seed.js              # Database seeder
│   └── package.json
└── package.json             # Root scripts
```

## Setup & Run Locally

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Redis (optional — falls back to in-memory)

### 1. Clone & Install
```bash
git clone <repo-url>
cd upaay
npm run install:all
```

### 2. Configure Environment
```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret

# Client
cp client/.env.example client/.env
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start Development
```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### Demo Credentials
- **Email:** demo@example.com
- **Password:** password123

## State Management

Redux Toolkit manages global state:
- `booking` slice — selected movie, theatre, show, seats, price
- `auth` slice — user info, JWT token, auth status

LocalStorage persistence:
- Booking selection state is saved to localStorage on every change
- Auth state (token + user) persists across sessions
- On page refresh, state is rehydrated from localStorage

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register user |
| POST | /api/auth/login | No | Login user |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/movies | No | List movies |
| GET | /api/movies/:id | No | Get movie |
| GET | /api/theatres | No | List theatres |
| GET | /api/shows/movie/:movieId | No | Shows by movie |
| GET | /api/shows/:id | No | Get show with seats |
| POST | /api/bookings | Yes | Create booking |
| GET | /api/bookings | Yes | User bookings |
| PATCH | /api/bookings/:id/cancel | Yes | Cancel booking |

## Assumptions

- Seat layout is fixed at 13 rows (A–M) × 12 columns (1–12) per screen
- Maximum 10 seats per booking
- Booking fee: ₹30, Convenience fee: ₹25 (fixed)
- Payment is simulated — no real payment processing
- Redis is optional — falls back to in-memory locking if unavailable
- Movie posters/banners use placeholder URLs (update seed data with real URLs)
