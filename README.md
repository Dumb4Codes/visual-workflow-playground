# ⚡ FlowForge — Visual Workflow Playground

A visual pipeline builder where you drag, drop, and connect nodes to create
workflows — then validate and execute them with real-time animated feedback.

**Live demo:** `https://your-app.vercel.app`

---

## 🖥️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Flow, Zustand, Tailwind CSS |
| Backend | Python 3.11, FastAPI, Pydantic |
| Deployment | Vercel (frontend) + Railway (backend) |
| Persistence | localStorage (no database needed) |

---

## 🚀 Deploy in 15 Minutes

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/flowforge.git
git push -u origin main
```

### Step 2 — Deploy Backend on Railway

1. Go to **railway.app** → New Project → Deploy from GitHub repo
2. Set Root Directory to `backend`
3. Railway auto-detects Python via `requirements.txt` and uses `Procfile`
4. Settings → Domains → Generate Domain → copy the URL

**Set environment variable in Railway:**
```
ALLOWED_ORIGINS = https://your-app.vercel.app
```

### Step 3 — Deploy Frontend on Vercel

1. Go to **vercel.com** → New Project → Import your GitHub repo
2. Set Root Directory to `frontend`
3. Add Environment Variable:
   ```
   REACT_APP_API_URL = https://your-railway-url.up.railway.app
   ```
4. Deploy → get your live Vercel URL

Go back to Railway and update `ALLOWED_ORIGINS` to your real Vercel URL, then Redeploy.

---

## 💻 Local Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm start
```

---

## 📁 Project Structure

```
flowforge/
├── .gitignore
├── README.md
├── backend/
│   ├── main.py           ← FastAPI routes + DAG algorithms
│   ├── requirements.txt  ← pinned Python dependencies
│   ├── Procfile          ← Railway start command
│   └── railway.toml      ← Railway build config
└── frontend/
    ├── vercel.json        ← Vercel routing config
    ├── .env.example       ← environment variable template
    ├── package.json
    └── src/
        ├── App.js
        ├── store.js       ← Zustand: canvas, execution, localStorage, toasts
        ├── toolbar.js
        ├── sidebar.js
        ├── ui.js
        ├── executionLog.js
        ├── toast.js
        └── nodes/         ← 9 node types + BaseNode
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | App info |
| GET | `/health` | Health check |
| POST | `/pipelines/parse` | Validate DAG |
| POST | `/pipelines/execute` | Validate + return execution order |

Interactive docs auto-generated at `/docs`.

---

## 🔑 Environment Variables

### Backend (Railway)
| Variable | Example | Description |
|---|---|---|
| `ALLOWED_ORIGINS` | `https://flowforge.vercel.app` | Comma-separated CORS origins |

### Frontend (Vercel)
| Variable | Example | Description |
|---|---|---|
| `REACT_APP_API_URL` | `https://flowforge.up.railway.app` | Backend base URL |
