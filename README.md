# MoodLearn — MVP

Mood-adaptive study companion. You tell it how you're feeling, paste your
material, and it reshapes notes (or a quiz) to fit that state — short and
blunt when you're tired, calm and minimal when you're stressed, deep and
detailed when you're focused.

## What's here

```
moodlearn/
  backend/     FastAPI service — talks to the Claude API
  frontend/    Plain HTML/CSS/JS — no build step, no framework
```

## Run it

**1. Backend**

```bash
cd backend
python3 -m venv venv && source venv/bin/activate    # optional but recommended
pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```

Check it's alive: open http://localhost:8000/health — should return `{"status":"ok"}`.
Interactive API docs: http://localhost:8000/docs

**2. Frontend**

No build step — just open the file:

```bash
cd frontend
open index.html          # macOS
# or: python3 -m http.server 5500   then visit http://localhost:5500
```

Pick a mood, paste some text, hit "Generate mood notes" or "Quiz me."

## What's implemented (MVP scope)

- 6 mood states → each maps to a distinct instruction sent to Claude
  (see `MOOD_INSTRUCTIONS` / `MOOD_QUIZ_DIFFICULTY` in `backend/main.py`)
- Mood-adapted note generation from pasted text
- Mood-adapted multiple-choice quiz generation with instant feedback
- In-session log of what you generated and when (resets on page reload —
  no database yet)

## Not yet built (next steps, in rough priority order)

1. **PDF upload** — right now you paste text. Add `PyMuPDF` in the backend
   to accept file uploads and extract text server-side.
2. **Persistence** — session log is in-memory JS only. Add Supabase/Firebase
   (or even a local SQLite file) so history survives a reload.
3. **Mood detection assist** — a quick 2-question check-in or a text
   sentiment pass instead of manual mood selection.
4. **Deploy** — backend to Render/Railway, frontend to Vercel/Netlify.
   Swap the hardcoded `API_BASE` in `frontend/app.js` for the deployed URL.

## Security note

Your Anthropic API key lives only in the backend `.env` — never put it in
the frontend. The frontend only ever talks to your own backend.
