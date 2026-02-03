# Wellness Creatures – Gamified Wellness Platform (Full-Stack)

## Overview

**Wellness Creatures** is a full-stack gamified wellness application developed for  
**ST0503 Backend Web Development (CA)**.

The platform encourages healthy real-life habits by allowing users to complete wellness challenges to earn points, care for digital companions, evolve creatures, purchase items, compete on leaderboards, and interact through a community forum.

**NOTE**: Images are all original and handdrawn for this project.

This project combines a **RESTful backend**, **JWT authentication**, **MySQL relational data**, and a **dynamic frontend** built with vanilla JavaScript and Bootstrap.

---

## Core Features

###  Authentication & User Management
- User registration and login (JWT-based)
- Secure session handling with automatic timeout detection
- Profile management:
  - Username update
  - Password update
  - Profile picture selection
- Account deletion

---

###  Wellness Challenges
- View and complete wellness challenges
- Log completion details
- Completion history tracking
- Admin-managed challenge creation, editing, and deletion
- Challenge attempt history per challenge

---

###  Pet Guardians System
- Starter creature selection
- Multiple owned creatures per user
- Active creature switching
- Multi-stage evolution system (Stage 1 → Stage 3)
- Daily satisfaction mechanic
- Evolution requirements based on:
  - Satisfaction
  - Completed challenges

---

###  Shop & Inventory
- Shop system using points
- Quantity-based purchasing
- Inventory management
- Use items to:
  - Increase creature satisfaction
  - Unlock evolution eligibility
- Creature-specific gameplay bonuses

---

###  Leaderboard & Rewards
- Top 10 leaderboard by total points
- Daily reward claim for Top 3 players
- Claim restrictions enforced server-side
- Starter tutorial triggered for new users

---

###  Community Forum
- Create discussion threads
- Reply to threads
- Modal-based thread viewing
- Thread reply count tracking
- Public interaction between users

---

###  Creature Dex & Collection
- Full creature encyclopedia (Dex)
- Locked / unlocked creature stages
- Personal creature collection view
- Active companion display

---

###  Admin & Moderation Tools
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
- Bcrypt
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
│   ├── configs/
│   └── app.js
│
├── public/
│   ├── css/
│   ├── images/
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
DB_DATABASE=wellness_creatures

JWT_SECRET_KEY=your-secret-key
JWT_EXPIRES_IN=15m
JWT_ALGORITHM=HS256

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

**Total Endpoints: 44**
**42 active routes** + **2 intentionally commented-out / unused routes**

---

### Authentication (`/auth`) — **3**

| Feature  | Method | URL              | Notes                   |
| -------- | ------ | ---------------- | ----------------------- |
| Register | POST   | `/auth/register` | Create new user account |
| Login    | POST   | `/auth/login`    | User login              |
| Me       | GET    | `/auth/me`       | Get current user info   |

---

### Users & Profile (`/users`) — **20** (18 active + 2 commented)

#### Leaderboard / Rewards

| Feature      | Method | URL                        | Notes                      |
| ------------ | ------ | -------------------------- | -------------------------- |
| Leaderboard  | GET    | `/users/leaderboard/top10` | Top 10 users               |
| Claim Reward | PUT    | `/users/claim`             | Daily reward (top 3 users) |

#### `/me` (Authenticated User)

| Feature          | Method | URL                     | Notes                  |
| ---------------- | ------ | ----------------------- | ---------------------- |
| Get Profile      | GET    | `/users/me`             | Get own profile        |
| Update Profile   | PUT    | `/users/me`             | Update own details     |
| Delete Account   | DELETE | `/users/me`             | Delete own account     |
| Change Password  | PUT    | `/users/me/password`    | Update password        |
| Update Icon      | PUT    | `/users/me/icon`        | Update profile picture |
| View Completions | GET    | `/users/me/completions` | Own challenge history  |
| View Inventory   | GET    | `/users/me/inventory`   | Own inventory          |

#### Collection

| Feature | Method | URL      | Notes          |
| ------- | ------ | -------- | -------------- |
| Get All | GET    | `/users` | List all users |

#### User-Scoped (`:user_id`)

| Feature          | Method | URL                                  | Notes                  |
| ---------------- | ------ | ------------------------------------ | ---------------------- |
| Get User         | GET    | `/users/:user_id`                    | Get user details       |
| Delete User      | DELETE | `/users/:user_id`                    | Admin / RootAdmin only |
| View Completions | GET    | `/users/:user_id/completions`        | User history           |
| View Inventory   | GET    | `/users/:user_id/inventory`          | Admin / RootAdmin only |
| Update Item Qty  | PUT    | `/users/:user_id/inventory/:item_id` | Admin / RootAdmin only |
| Remove Item      | DELETE | `/users/:user_id/inventory/:item_id` | Admin / RootAdmin only |
| Update Role      | PUT    | `/users/:user_id/role`               | Admin / RootAdmin only |
| Update Points    | PUT    | `/users/:user_id/points`             | Admin / RootAdmin only |

#### Commented / Reserved (Not Used)

| Feature     | Method | URL               | Notes         |
| ----------- | ------ | ----------------- | ------------- |
| Create User | POST   | `/users`          | Commented out |
| Update User | PUT    | `/users/:user_id` | Commented out |

---

### Wellness Challenges (`/challenges`) — **7**

| Feature            | Method | URL                               | Notes             |
| ------------------ | ------ | --------------------------------- | ----------------- |
| Get All            | GET    | `/challenges`                     | List challenges   |
| Create             | POST   | `/challenges`                     | Admin / RootAdmin |
| Admin View         | GET    | `/challenges/admin/:challenge_id` | Admin / RootAdmin |
| Get One            | GET    | `/challenges/:challenge_id`       | View challenge    |
| Complete Challenge | POST   | `/challenges/:challenge_id`       | Submit completion |
| Update             | PUT    | `/challenges/:challenge_id`       | Admin / RootAdmin |
| Delete             | DELETE | `/challenges/:challenge_id`       | Admin / RootAdmin |

---

### Creatures / Pet Guardians (`/creature`) — **8**

| Feature             | Method | URL                      | Notes                      |
| ------------------- | ------ | ------------------------ | -------------------------- |
| Get All Creatures   | GET    | `/creature`              | All creature types         |
| Get User Creatures  | GET    | `/creature/all/:user_id` | User’s creatures           |
| Get Active Creature | GET    | `/creature/:user_id`     | Active creature            |
| Start Creature      | POST   | `/creature/start`        | Choose starter             |
| New Starter         | POST   | `/creature/new`          | New creature after max evo |
| Use Item            | PUT    | `/creature/useitem`      | Use inventory item         |
| Evolve              | PUT    | `/creature/evolve`       | Evolve creature            |
| Switch Active       | PUT    | `/creature/switch`       | Switch active creature     |

---

### Shop System (`/shop`) — **2**

| Feature   | Method | URL           | Notes              |
| --------- | ------ | ------------- | ------------------ |
| Get Items | GET    | `/shop/items` | View shop items    |
| Buy Item  | POST   | `/shop/buy`   | Purchase shop item |

---

### Forum (`/api/forum`) — **4**

| Feature       | Method | URL                    | Notes               |
| ------------- | ------ | ---------------------- | ------------------- |
| Get Threads   | GET    | `/api/forum`           | View all threads    |
| Get Thread    | GET    | `/api/forum/:id`       | View thread details |
| Create Thread | POST   | `/api/forum`           | Auth required       |
| Reply Thread  | POST   | `/api/forum/:id/reply` | Auth required       |

---

## Gamification Mechanics

### Evolution Requirements

To evolve a creature:

1. **Satisfaction:** Reach 100 / 100
2. **Challenge Count:**

   * Stage 2 → 10 completions
   * Stage 3 → 30 completions

---

### Creature Perks (Stage 2+)

- **Sproutling**: Flat points bonus (`CHALLENGE_BONUS`)
- **Flameling**: Percentage multiplier boost (`CHALLENGE_MULTIPLIER`)
- **Aquafin**: Shop item cost reduction (`SHOP_DISCOUNT`)
- **Zephyra**: Random **Critical Hit** point bonus (`CHALLENGE_CRIT_CHANCE`)
- **Terranox**: Milestone reward points every *N* completions (`CHALLENGE_MILESTONE`)

---

## Architecture Notes

* Strict MVC separation
* Middleware-driven validation & authorization
* No Promises: Asynchronous operations use the Callback pattern exclusively.
* Role-based access control (frontend + backend)
* Global fetch wrapper with session timeout handling

---

## Author

**Ethan Chuwa Si Xuan**
DAAA/FT/1B/04
ST0503 Backend Web Development

GitHub:
[https://github.com/ST0503-BED/bed-ca2-EthanChuwaSiXuan](https://github.com/ST0503-BED/bed-ca2-EthanChuwaSiXuan)


