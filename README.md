<div align="center">

# 🥬 Daily Fresh Grocery

### Fresh groceries, one click away.

A grocery e-commerce web app with product browsing, cart, checkout and order history — in a sleek **black UI** with a dark / light mode toggle.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

[Features](#-features) · [Screenshots](#-screenshots) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started)

</div>

---

## 🛒 About

**Daily Fresh Grocery** lets shoppers browse a catalogue of fresh produce and daily essentials, filter and sort it, build a cart, and check out in a few taps. Product and category data is loaded into **Supabase (PostgreSQL)** with a seed script, and the app is served by a small **Node.js + Express** server.

> 💳 **Payments are simulated.** Checkout uses a dummy payment flow that always returns "Payment Successful" — no real money is ever charged.

---

## 🖼 Screenshots

### Home
![Home](docs/screenshots/home.png)

| Product Browsing | Cart |
| :--------------: | :--: |
| ![Products](docs/screenshots/products.png) | ![Cart](docs/screenshots/cart.png) |

| Checkout | Order History |
| :------: | :-----------: |
| ![Checkout](docs/screenshots/checkout.png) | ![Orders](docs/screenshots/orders.png) |


---

## ✨ Features

| | |
| --- | --- |
| 🔍 **Browse & discover** | Product browsing with search, filters and sorting |
| 🗂 **Categories** | Quick navigation by product category |
| 🛍 **Cart** | Add and remove items; the cart is saved in the browser (`localStorage`) |
| 💳 **Checkout** | Dummy payment flow that always ends in "Payment Successful" |
| 👤 **Account** | User account with order history, powered by Supabase Auth |
| 🌗 **Themes** | Black dark mode and a light mode, switchable with one toggle |

---

## 🧱 Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth |

---

## 🚀 Getting Started

**Prerequisites:** [Node.js](https://nodejs.org/) and a free [Supabase](https://supabase.com) project.

**1. Clone and install**

```bash
git clone https://github.com/gmelan2002/daily-fresh-grocery.git
cd daily-fresh-grocery
npm install
```

**2. Set up the database**

Open the **SQL Editor** in your Supabase project and run `supabase_reset.sql`.

**3. Add your Supabase credentials**

Provide your own Supabase project URL and keys to the server and seed script, and keep them out of version control.

**4. Load the products**

```bash
npm run seed
```

This loads the categories and products.

**5. Start the app**

```bash
npm start
```

Open **http://localhost:3000** 🎉

---

## 📁 Project Structure

```
daily-fresh-grocery/
├── public/                 Frontend (pages, styles, scripts, images)
├── data/                   Product and category data
├── server.js               Express server
├── seed.js                 Loads categories and products
├── supabase_schema.sql     Database schema
├── supabase_reset.sql      Database reset script
├── supabase_admin.sql      Admin setup
├── supabase_reviews.sql    Reviews setup
├── package.json
└── .gitignore
```

---

<div align="center">

Built by [@gmelan2002](https://github.com/gmelan2002) · If you like this project, leave a ⭐

</div>