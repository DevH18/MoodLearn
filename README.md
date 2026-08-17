# 🧠 MoodLearn

### A mood-adaptive AI study companion that changes **how you learn based on how you feel.**

> **Your mood affects how you learn. MoodLearn adapts your study material to match it.**

MoodLearn is an AI-powered learning companion designed around a simple idea: **the same study material doesn't work equally well in every mental state.**

Instead of giving every learner the same type of notes and questions, MoodLearn lets you select your current mood and then adapts the learning experience accordingly.

If you're **tired**, it keeps things short and simple.
If you're **stressed**, it keeps the explanation calm and focused.
If you're **focused**, it can provide deeper and more detailed learning material.

---

## 🎯 Why MoodLearn?

Traditional study tools usually treat every learning session the same.

MoodLearn takes a different approach:

**Mood → Adaptation → Learning**

You provide:

* 🧠 Your current mood
* 📚 The study material you want to learn

MoodLearn then uses AI to generate learning content that matches your selected state.

This can be useful for students who struggle to stay productive when their energy, focus, or emotional state changes throughout the day.

---

## ✨ What Can MoodLearn Do?

### 📝 Mood-Adaptive Notes

Paste your study material and MoodLearn generates notes according to your selected mood.

The same topic can be presented differently depending on your current state.

### 🧩 AI-Generated Quizzes

Turn your study material into multiple-choice questions.

The quiz difficulty and instructions are also adapted according to the selected mood.

### ⚡ Instant Feedback

Answer generated questions and receive immediate feedback, making the learning session more interactive.

### 📊 Session Activity

MoodLearn keeps an in-session record of the learning content you generated and when you generated it.

> **Note:** This history currently resets when the page is reloaded because persistent storage has not yet been implemented.

---

## 🔄 How It Works

```text
       👤 Student
           │
           ▼
    Select Current Mood
           │
           ▼
     📚 Paste Material
           │
           ▼
      🧠 MoodLearn
           │
           ▼
    AI Mood Adaptation
           │
       ┌───┴────┐
       ▼        ▼
   📝 Notes   🧩 Quiz
       │        │
       └───┬────┘
           ▼
    🎯 Personalized
       Learning
```

---

## 💡 Example

Imagine you need to study **Computer Networks**.

### 😴 You're tired

Instead of receiving a long explanation, MoodLearn can produce:

* Short summaries
* Key concepts
* Simple explanations
* Easier quiz questions

### 😰 You're stressed

The learning material can be structured to be:

* Calm
* Minimal
* Focused
* Less overwhelming

### 🔥 You're focused

MoodLearn can provide:

* Deeper explanations
* More detailed notes
* Challenging questions
* Greater conceptual depth

**The topic stays the same. The learning experience changes.**

---

## 🏗️ Project Architecture

MoodLearn uses a simple frontend-backend architecture:

```text
┌─────────────────────────────┐
│          Frontend           │
│      HTML / CSS / JavaScript│
└─────────────┬───────────────┘
              │
              │ HTTP Requests
              ▼
┌─────────────────────────────┐
│           Backend           │
│           FastAPI           │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│        Claude API           │
│      AI Content Generation  │
└─────────────────────────────┘
```

### Technology Stack

| Layer       | Technology                  |
| ----------- | --------------------------- |
| Frontend    | HTML, CSS, JavaScript       |
| Backend     | Python, FastAPI             |
| AI          | Anthropic Claude API        |
| API Server  | Uvicorn                     |
| Environment | Python `.env` configuration |

---

## 📁 Project Structure

```text
MoodLearn/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   └── ...
│
├── .gitignore
└── README.md
```

---

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/DevH18/MoodLearn.git
cd MoodLearn
```

### 2. Set up the backend

```bash
cd backend
python3 -m venv venv
```

Activate the virtual environment.

**Linux / macOS:**

```bash
source venv/bin/activate
```

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure your API key

Create a `.env` file inside the `backend` directory and add your Anthropic API key.

```env
ANTHROPIC_API_KEY=your_api_key_here
```

⚠️ **Never commit your API key to GitHub.**

### 4. Start the backend

```bash
uvicorn main:app --reload --port 8000
```

The API should now be available at:

```text
http://localhost:8000
```

### 5. Start the frontend

Open a second terminal:

```bash
cd frontend
python3 -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

### 6. Start learning

1. Select your mood.
2. Paste your study material.
3. Generate mood-adapted notes.
4. Generate a quiz.
5. Test your understanding.

---

## 🔐 Security

MoodLearn follows a basic but important security principle:

### Your API key stays on the backend.

The Anthropic API key should be stored in the backend `.env` file and **must never be exposed in frontend JavaScript or committed to GitHub**.

The frontend communicates with the backend rather than directly exposing the API key.

---

## 🚧 Current Limitations

MoodLearn is currently an **MVP**, so some features are intentionally not implemented yet.

* PDF upload is not currently supported.
* Learning history is not permanently stored.
* Mood selection is currently manual.
* The application has not yet been deployed as a production service.

These limitations also define the next stage of development.

---

## 🔮 Future Improvements

Potential improvements include:

### 📄 PDF Learning

Upload PDFs instead of manually copying and pasting text.

### 💾 Persistent Learning History

Store previous study sessions and mood patterns using a database such as SQLite, Firebase, or Supabase.

### 🧠 Automatic Mood Detection

Instead of manually selecting a mood, MoodLearn could estimate the learner's state through a short check-in or text-based sentiment analysis.

### 📈 Learning Analytics

Track:

* Study sessions
* Mood patterns
* Quiz performance
* Frequently studied topics
* Learning progress

### ☁️ Deployment

Deploy the frontend and backend so the application can be accessed without running it locally.

---

## 🌱 Why This Project Matters

MoodLearn explores a simple but important question:

> **What if learning systems adapted to the learner instead of expecting the learner to adapt to the system?**

Most educational applications focus on **what** a student should learn.

MoodLearn experiments with **how that information should be presented depending on the learner's current state.**

It combines:

**Artificial Intelligence + Personalized Learning + Mood-Aware Interaction**

to create a more flexible learning experience.

---

## 👥 Who Can Use MoodLearn?

MoodLearn can be useful for:

* 🎓 Students preparing for exams
* 💻 Developers learning technical concepts
* 📚 Self-learners
* 🧑‍💻 People studying from large amounts of text
* 📝 Anyone who wants AI-generated notes and quizzes adapted to their current state

---

## ⭐ What Makes It Different?

MoodLearn is not simply another AI note generator.

The core idea is **mood-adaptive learning**.

Instead of:

```text
Material → AI → Same Output
```

MoodLearn follows:

```text
Material + Learner's Current State
                ↓
             AI
                ↓
       Adapted Learning Experience
```

That makes the **learner's current state part of the learning process**.

---

## 📌 Project Status

**Current Version:** MVP

**Status:** 🚀 Active Development

MoodLearn currently demonstrates the core concept of mood-adaptive note and quiz generation. Future versions can expand this into a more complete personalized learning platform.

---

## 🤝 Contributing

Contributions and ideas are welcome.

If you have an idea for improving mood-adaptive learning, feel free to:

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

This project is currently available for development and educational purposes.

---

### 💭 Final Thought

**Learning isn't one-size-fits-all.**

Your energy changes.
Your focus changes.
Your mood changes.

**Your learning experience should be able to change too.**

#MoodLearn #AI #ArtificialIntelligence #PersonalizedLearning #EdTech #MachineLearning #StudentProductivity
