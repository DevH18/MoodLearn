# MoodLearn

**A study companion that adapts to how you're actually feeling — not just what you're studying.**

Pick your mood, drop in your material (paste it or upload a PDF/DOCX), and get notes or a quiz shaped around that state. Tired gets you 6-word bullets. Stressed gets you 5 calm, reassuring points. Confident gets you the tricky edge cases. Same material, six completely different outputs.

## Why

Every study tool treats a 2am cram session and a relaxed Sunday review the same way. MoodLearn doesn't — it changes *how* it teaches you based on *how you're doing*, which is the actual variable that determines whether studying works.

## What it does

- **6 mood states** — Focused, Tired, Stressed, Confused, Confident, Rushed — each mapped to a distinct delivery style
- **Mood-adapted notes** — same source material, restyled per mood (deep and structured vs. flash-card-only, for example)
- **Mood-adapted quiz** — difficulty and question style shift with mood, with instant feedback and explanations
- **PDF/DOCX upload** — drop in a textbook chapter or lecture notes directly, no manual copy-paste required
- **Session log** — tracks what you generated, in what mood, and when
- **Runs on a free AI backend** — no subscription, no per-use cost to run it yourself

## Tech stack

- **Backend:** FastAPI (Python) + [Groq](https://groq.com) for fast, free-tier LLM inference
- **Frontend:** Plain HTML/CSS/JS — no framework, no build step
- **File parsing:** PyMuPDF (PDF) and python-docx (DOCX)

## Screenshots

*(Add a screenshot or two here once you have one you like — a shot of the mood tiles and a generated notes result go a long way for anyone landing on this repo.)*

## Getting started

### 1. Get a free Groq API key

Sign up at [console.groq.com](https://console.groq.com) — no card required. Create an API key from the dashboard.

### 2. Run the backend

```bash
cd backend
pip install -r requirements.txt

# Windows (PowerShell)
$env:GROQ_API_KEY="your-key-here"
python -m uvicorn main:app --reload --port 8000

# Mac/Linux
export GROQ_API_KEY="your-key-here"
uvicorn main:app --reload --port 8000
```

Confirm it's alive at [http://localhost:8000/health](http://localhost:8000/health) — should return `{"status":"ok"}`. Interactive API docs: [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Run the frontend

No build step — just open the file:

```bash
cd frontend
# then open index.html directly in your browser
```

Pick a mood, upload a file or paste some text, and hit **Generate mood notes** or **Quiz me**.

## Running fully offline instead (no API key at all)

MoodLearn can also run on a local model via [Ollama](https://ollama.com), with zero API calls and zero cost, at the expense of speed and quality compared to Groq. Install Ollama, pull a small model (`ollama pull qwen3:1.7b`), and swap the request URL in `backend/main.py` from Groq's endpoint to `http://localhost:11434/api/chat`. Useful for testing without internet access or an API key.

## Project structure

```
MoodLearn/
  backend/
    main.py             FastAPI app — mood logic, Groq calls, file extraction
    requirements.txt
    .env.example
  frontend/
    index.html
    style.css
    app.js
  README.md
```

## Roadmap

- [ ] Persistence — session log currently resets on page reload
- [ ] Mood-vs-performance insights — track quiz scores against mood over time
- [ ] Auto mood detection — infer mood from a short check-in instead of manual selection
- [ ] Streaming responses — show notes as they generate instead of waiting for the full response
- [ ] Hosted version — a live link, not just something you run locally

## Contributing

This started as a solo hackathon project and is still evolving. Issues and PRs are welcome if you want to help push it toward something more students can actually use.

## Security note

Never commit a real API key. `backend/.env.example` should only ever contain a placeholder — copy it to a real `.env` (already gitignored) or export the key directly in your terminal, as shown above.
