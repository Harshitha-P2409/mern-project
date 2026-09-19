# CampusQuest - Gamified Campus Task Portal 🎮🎓

CampusQuest turns a standard student task manager into an RPG-style progression system for campus life. Complete assignments, lab reports, and club activities to earn XP, level up, and climb the campus leaderboard!

---

## 📁 Project Architecture & Folder Structure

```
campusquest/
├── backend/
│   ├── models/
│   │   ├── User.js              # Mongoose User schema (username, email, totalXP, level)
│   │   └── Task.js              # Mongoose Task schema (userId, title, category, difficulty, completed)
│   ├── routes/
│   │   ├── taskRoutes.js        # POST /api/tasks, PATCH /api/tasks/:id/complete, GET /api/tasks
│   │   ├── leaderboardRoutes.js # GET /api/leaderboard (sorted by totalXP desc)
│   │   └── userRoutes.js        # GET/POST /api/users
│   ├── .env.example             # Environment variable template
│   ├── package.json             # Express, Mongoose, CORS, Dotenv
│   └── server.js                # Express app entry point & MongoDB connection
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx        # User stats, XP progress bar, active quests list
│   │   │   ├── TaskCard.jsx         # Task item with animated checkbox & XP badges
│   │   │   ├── Leaderboard.jsx      # Campus rankings with gold/silver/bronze podium
│   │   │   ├── CreateTaskModal.jsx  # Modal dialog to add new quests
│   │   │   └── Navbar.jsx           # Top navigation bar with active user chip
│   │   ├── App.jsx                  # Main state container & Level-Up celebration modal
│   │   ├── index.css                # Tailwind base & custom gaming layer
│   │   └── main.jsx                 # React root render
│   ├── index.html                   # HTML template with gaming fonts
│   ├── package.json                 # React, Lucide icons, Tailwind CSS, Vite
│   ├── tailwind.config.js           # Quest theme colors & keyframes
│   ├── postcss.config.js            # PostCSS configuration
│   └── vite.config.js               # Vite config with API proxy
└── README.md
```

---

## ⚡ XP & Level Progression Mechanics

- **Difficulty XP Values**:
  - `Easy`: **+10 XP** (Quick tasks, e.g. attending club meetings)
  - `Medium`: **+25 XP** (Standard assignments, e.g. lab writeups)
  - `Hard`: **+50 XP** (Major milestones, e.g. term projects, exam prep)
- **Level Formula**:
  - Every **100 XP** grants **1 Level Up**.
  - `Level = Math.floor(totalXP / 100) + 1`
  - Current level progression bar: `(totalXP % 100)` out of `100 XP` (with percentage calculation).

---

## 🚀 Step-by-Step Setup Guide

### 1. Prerequisites
- **Node.js** (v18 or newer recommended)
- **MongoDB** (Local MongoDB Community Server running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 2. Backend Setup
1. Open a terminal and navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(Or on Windows PowerShell: `Copy-Item .env.example .env`)*
4. Start the backend server:
   ```bash
   npm run dev
   # Server runs on http://localhost:5000
   ```

### 3. Frontend Setup
1. Open a second terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   # App runs on http://localhost:3000
   ```

### 4. Testing the Application
- Open `http://localhost:3000` in your browser.
- Click **"Seed Demo"** in the top navbar (or the app will auto-seed sample students and tasks if the database is empty).
- Complete tasks by clicking the checkboxes on the **Dashboard** to watch your XP bar fill up and unlock the **Level Up** celebration!
- Switch to the **Leaderboard** tab to view your campus ranking against fellow students.
