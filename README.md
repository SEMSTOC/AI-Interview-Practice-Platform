# AI Interview Practice Platform

A full-stack AI-powered interview practice platform built with **React + TypeScript** (frontend) and **FastAPI + MongoDB** (backend).

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- MongoDB (local or Atlas)
- (Optional) OpenAI API key for AI features

---

### Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start dev server
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`  
Swagger docs: `http://localhost:8000/docs`

---

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Route handlers
│   │   │   ├── auth.py
│   │   │   ├── interviews.py
│   │   │   ├── questions.py
│   │   │   ├── answers.py
│   │   │   ├── resume.py
│   │   │   ├── analytics.py
│   │   │   ├── profile.py
│   │   │   ├── admin.py
│   │   │   ├── coding.py
│   │   │   └── router.py
│   │   ├── core/             # Config, security, database, DI
│   │   ├── models/           # Pydantic domain models
│   │   ├── schemas/          # Request/response DTOs
│   │   ├── services/         # Business logic
│   │   └── main.py           # FastAPI app factory
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    └── src/
        ├── api/              # Axios client + endpoint wrappers
        ├── components/       # Reusable UI components
        ├── contexts/         # React contexts (Auth, Theme)
        ├── hooks/            # Custom hooks
        ├── pages/            # Page components
        ├── store/            # Zustand stores
        ├── types/            # TypeScript types
        └── utils/            # Utility functions
```

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/interviews` | Start interview session |
| GET | `/api/v1/interviews` | List user sessions |
| POST | `/api/v1/interviews/{id}/answers` | Submit + evaluate answer |
| POST | `/api/v1/interviews/{id}/complete` | Complete session |
| POST | `/api/v1/questions/generate` | Generate questions (AI) |
| POST | `/api/v1/answers/evaluate` | Evaluate answer (AI) |
| POST | `/api/v1/resume/upload` | Upload & analyze resume |
| GET | `/api/v1/analytics` | Get performance analytics |
| GET | `/api/v1/profile` | Get profile |
| PATCH | `/api/v1/profile` | Update profile |
| GET | `/api/v1/coding/problems` | List coding problems |
| GET | `/api/v1/admin/users` | Admin: list users |
| GET | `/api/v1/admin/stats` | Admin: platform stats |
| GET | `/health` | Health check |

---

## 🤖 AI Features

The platform works **with or without an OpenAI API key**:

- **With key**: Real AI-generated questions, answer evaluation, and resume analysis via GPT-4o-mini
- **Without key**: Curated question bank (40+ questions across 4 categories), heuristic scoring, and mock resume analysis

Set `OPENAI_API_KEY` in your `.env` to enable AI features.

---

## 🔐 Authentication

JWT-based authentication:
- Access tokens expire in 30 minutes
- Refresh tokens expire in 7 days
- Tokens stored in `localStorage` (frontend)
- Bearer token sent in `Authorization` header

---

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| State | Zustand |
| Charts | Recharts |
| Code Editor | Monaco Editor |
| Backend | FastAPI, Python 3.11+ |
| Database | MongoDB (Motor async driver) |
| AI | OpenAI GPT-4o-mini |
| Auth | JWT (python-jose), bcrypt (passlib) |
