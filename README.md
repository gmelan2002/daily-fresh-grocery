# Daily Fresh Grocery

Daily fresh grocery e-commerce website. Black UI with dark/light mode, no database, dummy payment.

## Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: Supabase (PostgreSQL) + Supabase Auth

## Run
```bash
npm install
# 1) Run supabase_reset.sql in Supabase SQL Editor
# 2) npm run seed   (loads categories + products)
npm start
```
Open http://localhost:3000

## Features
- Product browsing, search, filters, sort
- Category navigation
- Shopping cart (localStorage)
- Checkout with dummy payment (always "Payment Successful")
- User account + order history
- Dark (black) / Light mode toggle
- No login/signup required

## Structure
See the project tree. Data is stored in `data/*.json` (no database). Images in `public/images/`.