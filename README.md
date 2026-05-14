# Hotel Management System (MERN)

Full-stack hotel system with JWT auth, role-based access, Stripe Elements payment flow, email verification/reset support, and admin analytics + room CRUD.

## Stack
- Frontend: React + Vite + React Router + Chart.js
- Backend: Node.js + Express + MongoDB (Mongoose)
- Security: `helmet`, rate limiting, JWT middleware, bcrypt hashing, request validation

## Features
- Register/login as customer or admin
- Email verification token flow
- Forgot/reset password token flow
- Browse rooms with availability check (date range calendar status)
- Room search/filter/sort/pagination on API
- Book and cancel room bookings
- Booking payment flow with Stripe Payment Intent + Stripe Elements confirmation
- Booking confirmation email trigger (SMTP optional)
- Admin dashboard stats: total bookings, revenue, available vs booked rooms, charts
- Admin room management: create/edit/delete rooms from UI

## Run

### Backend
1. Copy `backend/.env.example` to `backend/.env` and fill values.
2. Run:
   - `cd backend`
   - `npm run dev`

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`.
2. Run:
   - `cd frontend`
   - `npm run dev`

## API Overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/verify-email`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/rooms`
- `POST /api/bookings` (protected)
- `POST /api/bookings/confirm-payment` (protected)
- `PATCH /api/bookings/:id/cancel` (protected)
- `GET /api/bookings/my` (protected)
- `GET /api/admin/stats` (admin)

## Notes
- SMTP is optional; if not configured, booking and auth flows still succeed without outgoing emails.
- Stripe payment is optional in dev. Add real `STRIPE_SECRET_KEY` and `VITE_STRIPE_PUBLISHABLE_KEY` for card checkout.
