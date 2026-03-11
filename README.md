# Astrax — Fullstack Monorepo

A Next.js (frontend) + Express.js (backend) monorepo.

## Project Structure

```
astrax/
├── frontend/        ← Next.js 15 app (App Router, Tailwind, JS)
│   └── src/app/
└── backend/         ← Express.js REST API
    ├── src/
    │   ├── index.js           # Entry point
    │   ├── routes/            # Route definitions
    │   ├── controllers/       # Business logic
    │   └── middleware/        # Auth, error handling
    └── .env.example
```

## Getting Started

### Frontend
```bash
cd frontend
npm install
npm run dev       # http://localhost:3000
```

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev       # http://localhost:5000
```

## Team Workflow

| Team    | Folder       | Branch suggestion  |
|---------|--------------|--------------------|
| Backend | `backend/`   | `feat/backend-*`   |
| Frontend| `frontend/`  | `feat/frontend-*`  |

Merge both into `main` via pull requests.
