# Classes by Koustav

A tutoring website for **Classes 7–12** — English, Maths, Science & Computer Science. Built around the idea: **Understanding > Memorization.**

Koustav is a 3rd-year CSE (AI & ML) student who tutors with a concept-first, logic-driven approach — making learning feel less like memorization and more like thinking.

---

## Features

- **Hero** — Clear value proposition and call-to-action for a free trial class.
- **About** — Intro to Koustav with profile image and teaching philosophy.
- **Differentiators** — What makes the tutoring different (concept-first, relatable, engineering logic, up-to-date methods).
- **Subjects** — English, Mathematics, Computer Science, Physics, Chemistry, Biology (with class ranges and short descriptions).
- **YouTube** — Channel stats (subscribers, videos, views) and latest videos, powered by the FastAPI backend and YouTube Data API.
- **Contact** — Simple form that opens WhatsApp with a pre-filled message (name, class, subject, phone).
- **Responsive** — Layout and typography tuned for mobile and desktop.

---

## Tech stack

| Layer     | Stack |
|-----------|--------|
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui, React Router |
| **Backend**  | FastAPI, Python 3, Uvicorn, Google YouTube Data API v3 |

---

## Prerequisites

- **Node.js** 18+ and **npm** (for frontend)
- **Python** 3.10+ and **pip** (for backend)
- **YouTube Data API key** (optional; only if you want live channel stats and videos)

---

## Project structure

```
koustav-s-study-hub/
├── frontend/              # React + Vite SPA
│   ├── public/            # Static assets (logo.svg, pfp.svg, favicon, etc.)
│   └── src/
│       ├── components/
│       │   ├── frontend/  # Page sections (Hero, About, Contact, YouTube, etc.)
│       │   └── ui/        # shadcn/ui components
│       ├── pages/         # Index, NotFound
│       ├── hooks/         # use-mobile, use-toast
│       ├── lib/           # utils (cn, etc.)
│       └── main.tsx, App.tsx
├── backend/               # FastAPI YouTube proxy
│   ├── app/
│   │   └── main.py        # CORS, /stats, /videos, /video/{id}
│   ├── .env               # Not committed; see Environment variables
│   └── requirements.txt
├── PROJECT_STRUCTURE_AND_CODE.md   # Full file tree + source dump (optional reference)
└── README.md
```

---

## Quick start

### Frontend only

```bash
cd frontend
npm install
npm run dev
```

- App runs at **http://localhost:8080** (or the port Vite prints).
- The YouTube section will show an error or fallback if the backend is not running.

### Backend (for live YouTube stats & videos)

1. **Get credentials**
   - [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → Create API key.
   - Enable **YouTube Data API v3** for the project.
   - Find your **Channel ID** (e.g. from your YouTube channel page or the API).

2. **Create `backend/.env`** (this file is gitignored):

   ```env
   YOUTUBE_API_KEY=your_api_key_here
   YOUTUBE_CHANNEL_ID=your_channel_id_here
   ```

3. **Install and run**

   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

- API: **http://localhost:8000**
- Interactive docs: **http://localhost:8000/docs**

### Run both together

- Terminal 1: `cd backend && uvicorn app.main:app --reload --port 8000`
- Terminal 2: `cd frontend && npm run dev`
- Frontend is configured to call `http://localhost:8000` for the YouTube section.

---

## Environment variables

| Variable             | Where    | Required | Description                    |
|----------------------|----------|----------|--------------------------------|
| `YOUTUBE_API_KEY`    | backend  | Yes*     | Google API key for YouTube API |
| `YOUTUBE_CHANNEL_ID` | backend  | Yes*     | YouTube channel ID             |

\*Only if you run the backend and want live stats/videos.

---

## Frontend scripts

| Command           | Description                |
|-------------------|----------------------------|
| `npm run dev`     | Start dev server (HMR)     |
| `npm run build`   | Production build           |
| `npm run preview` | Serve production build     |
| `npm run lint`    | Run ESLint                 |
| `npm run test`    | Run Vitest tests           |

---

## API endpoints (backend)

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | `/`                         | API info and list of endpoints      |
| GET    | `/stats`                    | Channel statistics (subs, views, etc.) |
| GET    | `/videos?max_results=N`     | Latest videos (default 6)            |
| GET    | `/video/{video_id}`         | Single video details                 |

Responses are JSON. Errors return an `"error"` key with a message.

---

## Deployment notes

- **Frontend:** Build with `npm run build`; serve the `frontend/dist` folder with any static host (Vercel, Netlify, GitHub Pages, etc.).
- **Backend:** Run with Gunicorn + Uvicorn workers or a similar ASGI server; set CORS `allow_origins` to your frontend URL(s) in production (avoid `["*"]` with credentials in production).
- **Environment:** Keep `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` in environment variables on the server; do not commit `.env`.

---

## Links

- **YouTube channel:** [@ClassesbyKoustav](https://www.youtube.com/@ClassesbyKoustav)
- **Contact:** WhatsApp link and contact form on the site.

---

## License

Private project — Classes by Koustav, Kolkata.
