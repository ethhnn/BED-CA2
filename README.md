```md
# 🐾 Pet Guardians – Gamified Wellness Platform (Full-Stack)

## Overview

**Pet Guardians** is a full-stack gamified wellness application developed for  
**ST0503 Backend Web Development (CA)**.

The platform encourages healthy real-life habits by allowing users to complete wellness challenges to earn points, care for digital companions, evolve creatures, purchase items, compete on leaderboards, and interact through a community forum.

This project combines a **RESTful backend**, **JWT authentication**, **MySQL relational data**, and a **dynamic frontend** built with vanilla JavaScript and Bootstrap.

---

## Core Features

### 🔐 Authentication & User Management
- User registration and login (JWT-based)
- Secure session handling with automatic timeout detection
- Profile management:
  - Username update
  - Password update
  - Profile picture selection
- Account deletion

---

### 🧠 Wellness Challenges
- View and complete wellness challenges
- Log completion details
- Completion history tracking
- Admin-managed challenge creation, editing, and deletion
- Challenge attempt history per challenge

---

### 🐲 Pet Guardians System
- Starter creature selection
- Multiple owned creatures per user
- Active creature switching
- Multi-stage evolution system (Stage 1 → Stage 3)
- Daily satisfaction mechanic
- Evolution requirements based on:
  - Satisfaction
  - Completed challenges

---

### 🎒 Shop & Inventory
- Shop system using points
- Quantity-based purchasing
- Inventory management
- Use items to:
  - Increase creature satisfaction
  - Unlock evolution eligibility
- Creature-specific gameplay bonuses

---

### 🏆 Leaderboard & Rewards
- Top 10 leaderboard by total points
- Daily reward claim for Top 3 players
- Claim restrictions enforced server-side
- Starter tutorial triggered for new users

---

### 💬 Community Forum
- Create discussion threads
- Reply to threads
- Modal-based thread viewing
- Thread reply count tracking
- Public interaction between users

---

### 📖 Creature Dex & Collection
- Full creature encyclopedia (Dex)
- Locked / unlocked creature stages
- Personal creature collection view
- Active companion display

---

### 🧑‍💼 Admin & Moderation Tools
- Admin and Root Admin roles
- User management:
  - Role updates
  - Point adjustments
  - Inventory inspection
- Challenge management
- Admin-only UI controls (frontend-restricted and backend-validated)

---

## Technology Stack

### Backend
- Node.js
- Express.js
- MySQL
- JWT Authentication
- MVC Architecture (Routes / Controllers / Models)
- Callback-based async flow (no Promises)

### Frontend
- HTML5 / CSS3
- Vanilla JavaScript
- Bootstrap 5
- Custom modals & animations
- Dynamic DOM rendering
- Page transition effects

---

## Project Structure

```

├── src/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── middlewares/
│   ├── services/
│   └── configs/
│
├── public/
│   ├── css/
│   ├── js/
│   └── *.html
│
├── index.js
├── package.json
└── .env

````

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MySQL Server

### 1. Install Dependencies
```bash
npm install
````

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_DATABASE=pet_guardians
JWT_SECRET=your_secret
```

### 3. Initialize Database

```bash
npm run init_tables
```

### 4. Start Server

```bash
npm start
```

**Development Mode (Hot Reload)**

```bash
npm run dev
```

---

## API Endpoints Summary

📌 **Total Endpoints: 44**

> Includes **2 intentionally commented-out / unused routes** that remain in the codebase for extensibility and future features.

---

### Authentication (`/auth`)

* `POST /auth/login`
* `POST /auth/register`
* `GET /auth/me`

---

### Users & Profile (`/users`)

* `GET /users`
* `GET /users/:user_id`
* `PUT /users/:user_id`
* `DELETE /users/:user_id` *(admin/rootadmin)*
* `GET /users/leaderboard/top10`
* `PUT /users/claim`
* `GET /users/:user_id/inventory`
* `GET /users/:user_id/completions`
* `PUT /users/me`
* `PUT /users/me/password`
* `PUT /users/me/icon`
* `DELETE /users/me`

---

### Wellness Challenges (`/challenges`)

* `GET /challenges`
* `POST /challenges`
* `POST /challenges/:challenge_id`
* `GET /challenges/:challenge_id`
* `PUT /challenges/:challenge_id`
* `DELETE /challenges/:challenge_id`
* `GET /challenges/admin/:challenge_id`

---

### Creatures / Pet Guardians (`/creature`)

* `GET /creature`
* `GET /creature/:user_id`
* `GET /creature/all/:user_id`
* `POST /creature/start`
* `PUT /creature/switch`
* `PUT /creature/useitem`
* `PUT /creature/evolve`
* `POST /creature/new`

---

### Shop System (`/shop`)

* `GET /shop/items`
* `POST /shop/buy`

---

### Forum (`/api/forum`)

* `GET /api/forum`
* `POST /api/forum`
* `GET /api/forum/:thread_id`
* `POST /api/forum/:thread_id/reply`

---

### Commented / Reserved Routes (Not Used)

* *(2 routes intentionally commented out for future extension and testing purposes)*

---

## Gamification Mechanics

### Evolution Requirements

To evolve a creature:

1. **Satisfaction:** Reach 100 / 100
2. **Challenge Count:**

   * Stage 2 → 10 completions
   * Stage 3 → 30 completions

---

### Creature Bonuses

* **Sproutling:** Flat challenge bonus
* **Flameling:** Percentage multiplier
* **Aquafin:** Shop discounts
* **Zephyra:** Random critical bonus
* **Terranox:** Milestone reward system

---

## Architecture Notes

* Strict MVC separation
* Middleware-driven validation & authorization
* Role-based access control (frontend + backend)
* Global fetch wrapper with session timeout handling
* No external frameworks beyond Bootstrap

---

## Author

**Ethan Chuwa Si Xuan**
DAAA/FT/1B/04
ST0503 Backend Web Development

GitHub:
[https://github.com/ST0503-BED/bed-ca1-EthanChuwaSiXuan](https://github.com/ST0503-BED/bed-ca1-EthanChuwaSiXuan)
``️

```
