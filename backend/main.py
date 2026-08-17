import os
import json
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests

import fitz
import docx
from fastapi import UploadFile, File


app = FastAPI(title="MoodLearn API")

# Allow the local frontend (opened as a file or served on any localhost port) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = "llama-3.1-8b-instant"

Mood = Literal["focused", "tired", "stressed", "confused", "confident", "rushed"]

MOOD_INSTRUCTIONS: dict[str, str] = {
    "focused": (
        "The student is focused and alert. Give thorough, well-structured notes with "
        "clear sub-points and connections between ideas. It's fine to go deep."
    ),
    "tired": (
        "The student is tired. Give the absolute minimum needed to pass: short bullet "
        "points, no more than 6-8 words each, only the highest-yield facts. No paragraphs."
    ),
    "stressed": (
        "The student is stressed. Be calm and reassuring in tone. Only list the critical, "
        "must-know points — nothing extra that could add to overwhelm. Reassure them this "
        "is manageable. Group into a short numbered list of at most 5 core points."
    ),
    "confused": (
        "The student is confused. Explain concepts from first principles, in plain simple "
        "language, using one short analogy per hard concept. Define any jargon the first "
        "time it appears."
    ),
    "confident": (
        "The student is confident. Focus on edge cases, commonly confused details, and "
        "trickier exam-style nuances rather than the basics they already know."
    ),
    "rushed": (
        "The student is rushed and has very little time. Output only flash-card style "
        "Q&A pairs (question on one line, answer on the next), 5-8 cards max, each answer "
        "under 10 words."
    ),
}

MOOD_QUIZ_DIFFICULTY: dict[str, str] = {
    "focused": "a balanced mix of medium and hard questions",
    "tired": "3 short, easy recall questions only",
    "stressed": "3 gentle, confidence-building easy questions",
    "confused": "easy questions that reinforce the core definitions",
    "confident": "hard, nuanced, edge-case questions",
    "rushed": "3 quick-fire easy questions",
}


class NotesRequest(BaseModel):
    mood: Mood
    material: str  # raw pasted study text


class NotesResponse(BaseModel):
    notes: str


class QuizRequest(BaseModel):
    mood: Mood
    material: str


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    correct_index: int
    explanation: str


class QuizResponse(BaseModel):
    questions: list[QuizQuestion]


@app.post("/generate-notes", response_model=NotesResponse)
def generate_notes(req: NotesRequest):
    if not req.material.strip():
        raise HTTPException(400, "material is empty")

    instruction = MOOD_INSTRUCTIONS[req.mood]
    prompt = (
        f"Study material:\n---\n{req.material.strip()}\n---\n\n"
        f"Task: Produce exam-relevant study notes from the material above.\n"
        f"Mood-based delivery style: {instruction}\n\n"
        f"Output ONLY the notes themselves. Do not repeat, quote, or summarize "
        f"the instructions. Do not include the words 'Study material' anywhere "
        f"in your response. Start directly with the first note."
    )

    try:
        resp = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {os.environ['GROQ_API_KEY']}"},
            json={
                "model":MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 800,
            },
            timeout=60,
        )
    except Exception as e:
        raise HTTPException(502, f"Ollama error:{e}")    

    if resp.status_code != 200:
        raise HTTPException(502, f"Groq error {resp.status_code}: {resp.text}")

    text = resp.json()["choices"][0]["message"]["content"]
    text = text.replace("**", "").replace("__", "").replace("##", "").replace("#", "")

# Safety net: if the model echoed the prompt wrapper, cut everything up to the last "---"
    if "Study material" in text and "---" in text:
        text = text.rsplit("---", 1)[-1].strip()

    return NotesResponse(notes=text)

@app.post("/generate-quiz", response_model=QuizResponse)
def generate_quiz(req: QuizRequest):
    if not req.material.strip():
        raise HTTPException(400, "material is empty")

    difficulty = MOOD_QUIZ_DIFFICULTY[req.mood]
    prompt = (
        f"Study material:\n---\n{req.material.strip()}\n---\n\n"
        f"Generate {difficulty}, based only on the material above.\n"
        f"Respond ONLY with valid JSON, no markdown fences, no preamble, matching exactly:\n"
        f'{{"questions": [{{"question": "...", "options": ["...","...","...","..."], '
        f'"correct_index": 0, "explanation": "..."}}]}}'
    )

    try:
        resp = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {os.environ['GROQ_API_KEY']}"},
            json={
                "model":MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 800,
            },
            timeout=60,
        )
    except Exception as e:
        raise HTTPException(502, f"Ollama error: {e}")
    if resp.status_code != 200:
        raise HTTPException(502, f"Groq error {resp.status_code}: {resp.text}")

    text = resp.json()["choices"][0]["message"]["content"]
    raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()

    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(502, "Model did not return valid JSON")

    return QuizResponse(**parsed)

@app.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    filename = file.filename.lower()
    content = await file.read()

    if filename.endswith(".pdf"):
        try:
            doc = fitz.open(stream=content, filetype="pdf")
            text = "\n".join(page.get_text() for page in doc)
        except Exception as e:
            raise HTTPException(400, f"Couldn't read PDF: {e}")

    elif filename.endswith(".docx"):
        try:
            import io
            d = docx.Document(io.BytesIO(content))
            text = "\n".join(p.text for p in d.paragraphs)
        except Exception as e:
            raise HTTPException(400, f"Couldn't read docx: {e}")

    else:
        raise HTTPException(400, "Only .pdf and .docx files are supported")

    if not text.strip():
        raise HTTPException(400, "No text found in file (might be a scanned/image-based document)")

    return {"text": text}


@app.get("/health")
def health():
    return {"status": "ok"}