# FitAI Pro — Enterprise AI Personal Fitness & Recovery Web Application

FitAI Pro is a production-ready, full-stack AI fitness platform featuring custom workout generators, set/rep loggers, nutrition macro tracking, recovery readiness index, AI Coach LLM chat service, analytics heatmaps, and administrative system overwatch.

---

## 🌟 Key Modules & System Capabilities

- **Phase 1: Project Foundation & PostgreSQL Architecture**: Express backend with CORS, Helmet security, Morgan logger, Global Error Handler, and Prisma ORM client connection.
- **Phase 2: Premium Dark Glassmorphic Design System**: Custom `:root` CSS design system (`#F5C400` Primary, `#FFD60A` Accent, `#A3E635` Success, `#0D0D0D` Background), 20+ reusable UI components (`GlassCard`, `Button`, `Input`, `ProgressRing`, `StatCard`, `ToastNotification`, `Modal`, `Drawer`), and live `/style-guide` route.
- **Phase 3: JWT Authentication & User Roles**: Access & Refresh token authentication, password hashing via `bcryptjs`, protected route wrapper (`ProtectedRoute.jsx`), role-based authorization (`USER`, `TRAINER`, `ADMIN`), and session persistence.
- **Phase 4: Personal Dashboard**: Daily progress summary, 8 stat cards (Calories, Minutes, Weight, Steps, Water, Sleep, Heart Rate, Streak), Today's AI Workout card, weekly/monthly chart toggles, activity feed, and quick log modals.
- **Phase 5: AI Workout Planner & Active Session Player**: AI Routine Generator with filters (Goal, Equipment, Duration, Difficulty, Target Muscle), exercise cards, active workout player with live stopwatch, 60s rest timer modal, set logger, and victory summary screen.
- **Phase 6: Nutrition & Water Tracker**: Daily macro progress bars (Calories, Protein, Carbs, Fat), interactive water intake tracker (+250ml, +500ml quick add), meal planner cards (Breakfast, Lunch, Dinner, Snack), and AI recommended grocery shopping list.
- **Phase 7: Analytics & Muscle Heatmap**: Readiness score ring (88/100), consistency score (94%), timeframe chart selector (Weekly, Monthly, Yearly), muscle activation heatmap, 1RM compound lift strength cards, and PDF/JSON export.
- **Phase 8: Recovery & Health**: Recovery Readiness (92%), Body Battery (85%), HRV (68 ms), Sleep timeline stages (Deep, REM, Light, Awake), and `GuidedBreathingModal` with 4-7-8 breathing circle animation.
- **Phase 9: AI Coach Chat Engine**: ChatGPT-style thread UI, suggested prompt chips, markdown formatting, copy message handler, voice simulation button, and extensible AI provider service supporting OpenAI & Gemini.
- **Phase 10: Profile & App Settings**: Personal metrics editor (Height, Weight, Goal, Level), connected device toggles (Apple Health, Garmin, Strava, Google Fit), notifications, language selector, achievements showcase, JSON export, and account deletion.
- **Phase 11: Admin Portal & System Overwatch**: Admin authorization, system metric tiles (1,420 users, 248 active sessions, 99.98% uptime), user table with search & role modifier dropdowns, exercise library CRUD, and announcement broadcast.
- **Phase 12: Production Readiness & Quality Assurance**: 404 Not Found page, 500 ErrorBoundary, Offline banner detection, Docker support (`Dockerfile`, `docker-compose.yml`), and zero compilation warnings.

---

## 🛠️ Tech Stack & Directory Architecture

```text
FIT AI X/
├── docker-compose.yml
├── package.json               # Root monorepo scripts
├── README.md                  # Comprehensive Documentation
├── backend/
│   ├── config/                # Environment variables configuration
│   ├── controllers/           # Express controllers (auth, dashboard, workout, nutrition, analytics, recovery, aiCoach, settings, admin)
│   ├── database/              # Prisma database client & health query helpers
│   ├── middleware/            # Auth, Role, Validation, Error & Security middlewares
│   ├── prisma/                # PostgreSQL schema.prisma (10 models: User, RefreshToken, Exercise, Workout, WorkoutExercise, WorkoutSession, LoggedSet, Food, Meal, WaterLog, RecoveryLog, ChatMessage, UserSettings)
│   ├── routes/                # REST API v1 routing system (/api/v1/...)
│   ├── services/              # AI Coach service layer
│   ├── Dockerfile
│   ├── package.json
│   └── server.js              # Express server entry point
│
└── frontend/
    ├── src/
    │   ├── components/        # Reusable component library (ui/ Button, GlassCard, ProgressRing, etc. + Player & Breathing Modals)
    │   ├── context/           # AuthContext & ToastNotification Context
    │   ├── pages/             # Route pages (Dashboard, WorkoutPlanner, Nutrition, Analytics, Recovery, AiCoach, ProfileSettings, AdminPortal, StyleGuide)
    │   ├── services/          # API client service layer
    │   ├── styles/            # CSS variables & keyframe animations
    │   ├── App.jsx            # Main App Shell & Router
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js         # Vite dev server with proxy to port 5000
    ├── Dockerfile
    └── package.json
```

---

## 🚦 Quick Start Guide

### 1. Installation
Install all dependencies across the root monorepo, backend, and frontend:

```bash
npm run install:all
```

### 2. Environment Configuration

#### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fitai_pro?schema=public"
JWT_SECRET=fitai_pro_jwt_secret_key_2026_super_secure
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=fitai_pro_refresh_secret_key_2026
JWT_REFRESH_EXPIRES_IN=30d
```

#### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=/api/v1
```

### 3. Prisma Database Setup
```bash
cd backend
npm run prisma:generate
```

### 4. Running Development Servers
```bash
# Launch both backend (port 5000) and frontend (port 5173) concurrently
npm run dev
```

---

## 📡 REST API Endpoint Reference (`/api/v1`)

| Module | Endpoint | Method | Description |
| :--- | :--- | :--- | :--- |
| **System** | `/health` | `GET` | System health check (Express & PostgreSQL) |
| **Auth** | `/auth/register` | `POST` | User registration with metrics |
| **Auth** | `/auth/login` | `POST` | User authentication & JWT issuance |
| **Auth** | `/auth/me` | `GET` | Get current user profile (Protected) |
| **Dashboard** | `/dashboard/summary` | `GET` | Summary fitness metrics |
| **Dashboard** | `/dashboard/today-workout` | `GET` | Today's AI routine mini-card |
| **Workouts** | `/workouts/generate` | `POST` | AI Workout Routine Generator |
| **Workouts** | `/workouts/:id/finish` | `POST` | Complete workout & log volume |
| **Nutrition** | `/nutrition/summary` | `GET` | Daily macro & hydration summary |
| **Nutrition** | `/nutrition/log-meal` | `POST` | Log meal entry |
| **Analytics** | `/analytics/overview` | `GET` | Fitness readiness index & consistency |
| **Analytics** | `/analytics/muscle-heatmap`| `GET` | Muscle group activation percentages |
| **Recovery** | `/recovery/summary` | `GET` | HRV, Sleep score, and Stress index |
| **AI Coach** | `/ai-coach/chat` | `POST` | Chat message exchange with AI Coach |
| **Settings** | `/settings` | `PUT` | Update notification & app preferences |
| **Admin** | `/admin/stats` | `GET` | High-level system statistics (Admin) |
| **Admin** | `/admin/users` | `GET` | Search & filter user directory (Admin) |

---

## 🐳 Docker Deployment

Spin up PostgreSQL, Express Backend, and Nginx Frontend in isolated Docker containers:

```bash
docker-compose up --build
```
