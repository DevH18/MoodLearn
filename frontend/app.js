const API_BASE = "http://localhost:8000";

const MOODS = [
  {
    id: "focused",
    label: "Focused",
    desc: "Clear skies, go deep",
    forecast: "Clear skies ahead — thorough, structured notes coming up.",
    color: "var(--focused)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M22 12h-3M5 12H2M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1M18.4 18.4l-2.1-2.1M7.7 7.7L5.6 5.6"/></svg>`
  },
  {
    id: "tired",
    label: "Tired",
    desc: "Overcast, keep it short",
    forecast: "Overcast conditions — keeping things short and low-effort.",
    color: "var(--tired)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M17.5 19a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.3-1.9A5 5 0 0 0 7 19h10.5z"/></svg>`
  },
  {
    id: "stressed",
    label: "Stressed",
    desc: "Storm brewing, go gentle",
    forecast: "Storm warning — dialing it back to just the essentials.",
    color: "var(--stressed)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M17.5 15a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.3-1.9A5 5 0 0 0 7 15h10.5z"/><path d="M10 17l-1.5 3M14 17l-1.5 3"/></svg>`
  },
  {
    id: "confused",
    label: "Confused",
    desc: "Foggy, start from basics",
    forecast: "Fog rolling in — starting from first principles.",
    color: "var(--confused)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 10h18M3 14h12M3 18h18M3 6h9"/></svg>`
  },
  {
    id: "confident",
    label: "Confident",
    desc: "Bright, push the edges",
    forecast: "Bright and clear — pushing into the trickier edge cases.",
    color: "var(--confident)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="5.5"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>`
  },
  {
    id: "rushed",
    label: "Rushed",
    desc: "High winds, flash cards only",
    forecast: "High winds — flash cards only, no time to spare.",
    color: "var(--rushed)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 8h14a3 3 0 1 0-3-3M2 13h18a3 3 0 1 1-3 3M2 18h11a3 3 0 1 0-3-3"/></svg>`
  },
];

let selectedMood = "focused";
const sessions = [];

const moodPanel = document.getElementById("moodPanel");
const forecastStrip = document.getElementById("forecastStrip");
const materialInput = document.getElementById("materialInput");
const fileInput = document.getElementById("fileInput");
const fileStatus = document.getElementById("fileStatus");
const genNotesBtn = document.getElementById("genNotesBtn");
const genQuizBtn = document.getElementById("genQuizBtn");
const resultPanel = document.getElementById("resultPanel");
const resultTitle = document.getElementById("resultTitle");
const resultMoodChip = document.getElementById("resultMoodChip");
const resultBody = document.getElementById("resultBody");
const sessionLog = document.getElementById("sessionLog");
const toastStack = document.getElementById("toastStack");

function currentMoodMeta() {
  return MOODS.find(m => m.id === selectedMood);
}

function renderMoodTiles() {
  moodPanel.innerHTML = "";
  MOODS.forEach(m => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "mood-tile" + (m.id === selectedMood ? " active" : "");
    tile.style.setProperty("--accent", m.color);
    tile.innerHTML = `${m.icon}<div class="label">${m.label}</div><div class="desc">${m.desc}</div>`;
    tile.addEventListener("click", () => {
      selectedMood = m.id;
      renderMoodTiles();
      renderForecast();
    });
    moodPanel.appendChild(tile);
  });
}

function renderForecast() {
  const meta = currentMoodMeta();
  forecastStrip.style.setProperty("--accent", meta.color);
  forecastStrip.innerHTML = `<span class="dot"></span>${meta.forecast}`;
}

renderMoodTiles();
renderForecast();

// ---------- Toasts ----------
function showToast(title, message, tone = "error") {
  const el = document.createElement("div");
  el.className = "toast";
  const accentVar = tone === "error" ? "var(--rushed)" : "var(--confident)";
  el.style.setProperty("--accent", accentVar);
  el.innerHTML = `<strong>${title}</strong>${message}`;
  toastStack.appendChild(el);

  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 220);
  }, 5000);
}

// Turn raw backend/API error text into something a student can act on.
function friendlyError(rawMessage) {
  const msg = (rawMessage || "").toLowerCase();
  if (msg.includes("rate_limit") || msg.includes("429")) {
    return "High demand right now — wait a few seconds and try again.";
  }
  if (msg.includes("failed to fetch") || msg.includes("networkerror")) {
    return "Can't reach the backend. Is it running?";
  }
  if (msg.includes("timeout") || msg.includes("timed out")) {
    return "That took too long and timed out. Try again, or use a shorter passage.";
  }
  if (msg.includes("empty") || msg.includes("material is empty")) {
    return "Add some study material first — paste text or upload a file.";
  }
  if (msg.includes("valid json") || msg.includes("did not return")) {
    return "The quiz came back malformed. Try again — this happens occasionally.";
  }
  return rawMessage || "Something went wrong.";
}

// ---------- Session log ----------
function logSession(mode) {
  const meta = currentMoodMeta();
  const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  sessions.unshift({ mode, mood: meta.label, color: meta.color, stamp });
  renderLog();
}

function renderLog() {
  if (sessions.length === 0) {
    sessionLog.innerHTML = `<div class="log-empty">No sessions yet. Your mood-vs-material history shows up here.</div>`;
    return;
  }
  sessionLog.innerHTML = sessions.map(s => `
    <div class="log-row">
      <span class="log-mood" style="--accent:${s.color}">${s.mood}</span>
      <span>${s.mode}</span>
      <span>${s.stamp}</span>
    </div>
  `).join("");
}

// ---------- API ----------
async function callApi(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

function setLoading(btn, isLoading, label) {
  btn.disabled = isLoading;
  btn.querySelector(".btn-label").textContent = label;
  const existingSpinner = btn.querySelector(".spinner");
  if (isLoading && !existingSpinner) {
    btn.insertAdjacentHTML("afterbegin", `<span class="spinner"></span>`);
  } else if (!isLoading && existingSpinner) {
    existingSpinner.remove();
  }
}

function showResult(title) {
  const meta = currentMoodMeta();
  resultPanel.hidden = false;
  resultPanel.style.animation = "none";
  void resultPanel.offsetWidth; // restart the rise animation
  resultPanel.style.animation = "";
  resultTitle.textContent = title;
  resultMoodChip.textContent = meta.label;
  resultMoodChip.style.setProperty("--accent", meta.color);
  resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- File upload ----------
fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  fileStatus.className = "file-status";
  fileStatus.textContent = "Extracting text...";

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`${API_BASE}/extract-text`, { method: "POST", body: formData });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Request failed (${res.status})`);
    }
    const data = await res.json();
    materialInput.value = data.text;
    fileStatus.className = "file-status success";
    fileStatus.textContent = `Loaded "${file.name}" (${data.text.length} characters)`;
  } catch (e) {
    fileStatus.className = "file-status error";
    fileStatus.textContent = "Couldn't read that file";
    showToast("Upload failed", friendlyError(e.message));
  }
});

// ---------- Notes ----------
genNotesBtn.addEventListener("click", async () => {
  const material = materialInput.value.trim();
  if (!material) {
    showToast("Nothing to work with", friendlyError("material is empty"));
    return;
  }

  setLoading(genNotesBtn, true, "Generating...");
  try {
    const data = await callApi("/generate-notes", { mood: selectedMood, material });
    showResult("Your notes");
    resultBody.textContent = data.notes;
    logSession("notes");
  } catch (e) {
    showToast("Couldn't generate notes", friendlyError(e.message));
  } finally {
    setLoading(genNotesBtn, false, "Generate mood notes");
  }
});

// ---------- Quiz ----------
genQuizBtn.addEventListener("click", async () => {
  const material = materialInput.value.trim();
  if (!material) {
    showToast("Nothing to work with", friendlyError("material is empty"));
    return;
  }

  setLoading(genQuizBtn, true, "Generating...");
  try {
    const data = await callApi("/generate-quiz", { mood: selectedMood, material });
    showResult("Quick quiz");
    renderQuiz(data.questions);
    logSession("quiz");
  } catch (e) {
    showToast("Couldn't generate quiz", friendlyError(e.message));
  } finally {
    setLoading(genQuizBtn, false, "Quiz me");
  }
});

function renderQuiz(questions) {
  resultBody.innerHTML = "";
  questions.forEach((q, qi) => {
    const wrap = document.createElement("div");
    wrap.className = "quiz-q";
    wrap.innerHTML = `<div class="q-text">${qi + 1}. ${q.question}</div>`;

    q.options.forEach((opt, oi) => {
      const optBtn = document.createElement("button");
      optBtn.type = "button";
      optBtn.className = "quiz-opt";
      optBtn.textContent = opt;
      optBtn.addEventListener("click", () => {
        wrap.querySelectorAll(".quiz-opt").forEach(b => b.disabled = true);
        optBtn.classList.add(oi === q.correct_index ? "correct" : "incorrect");
        if (oi !== q.correct_index) {
          wrap.querySelectorAll(".quiz-opt")[q.correct_index].classList.add("correct");
        }
        const explain = document.createElement("div");
        explain.className = "quiz-explain";
        explain.textContent = q.explanation;
        wrap.appendChild(explain);
      });
      wrap.appendChild(optBtn);
    });

    resultBody.appendChild(wrap);
  });
}