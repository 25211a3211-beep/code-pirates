# 🧠 DriftSense — Agent With Memory + Drift Detection

> **HackForge Codeathon · Problem 5 · EASY**
> Full-Stack · No Database · Node.js + Express + Claude AI

---

## 🎯 What It Does

DriftSense is an AI-powered behavioral memory agent that:

- **Remembers** all inputs in a user session (in-memory, no database)
- **Analyzes** each new input against the full memory history using Claude AI
- **Detects drift** — flags when your preferences, behavior, or context meaningfully shifts
- **Explains why** — *"Your preferences have shifted because..."*
- **Recommends** updated actions based on your evolving behavioral pattern
- Scores **behavioral stability** from 0–100

---

## 🚀 Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/driftsense.git
cd driftsense
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set your API key
```bash
cp .env.example .env
# Edit .env and add your Anthropic API key
```

```env
ANTHROPIC_API_KEY=sk-ant-...
PORT=3000
```

### 4. Run the server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

### 5. Open the app
```
http://localhost:3000
```

---

## 📁 Project Structure

```
driftsense/
├── server/
│   └── index.js          # Express server + in-memory store + Claude API
├── public/
│   ├── index.html         # Frontend HTML
│   ├── css/
│   │   └── style.css      # Retro-futuristic terminal UI
│   └── js/
│       ├── api.js         # Frontend fetch client
│       ├── ui.js          # DOM rendering helpers
│       └── app.js         # Main controller / event logic
├── .env.example           # API key template
├── .gitignore
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/analyze` | Submit input, get AI analysis + drift detection |
| `GET`  | `/api/memory/:sessionId` | Fetch full memory for a session |
| `DELETE` | `/api/memory/:sessionId` | Clear session memory |
| `GET`  | `/api/stats/:sessionId` | Get session stats (count, drifts, top tag, stability) |

### POST `/api/analyze` — Request body
```json
{
  "sessionId": "nikhil_session",
  "userInput": "I want to focus on machine learning and AI products",
  "tags": ["career", "learning"]
}
```

### POST `/api/analyze` — Response
```json
{
  "success": true,
  "entry": { "id": 1234567890, "timestamp": "...", "drift": false, "stability": 85 },
  "analysis": {
    "observation": "User is focused on AI and ML skill development",
    "pattern": "Consistent interest in technical upskilling across entries",
    "drift_detected": false,
    "drift_explanation": "",
    "updated_recommendations": ["Start with Python ML libraries", "Build a portfolio project", "Join AI communities"],
    "stability_score": 85,
    "dominant_theme": "AI-focused career growth"
  },
  "memoryCount": 3
}
```

---

## 🧠 How Drift Detection Works

1. Every input is stored in **server-side in-memory storage** (no database)
2. On each submission, the full session history is passed to **Claude AI** as context
3. Claude compares the new input against previous patterns
4. If a meaningful behavioral shift is detected → `drift_detected: true` + explanation
5. A **stability score** (0–100) tracks how consistent behavior is over time

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express.js |
| AI Engine | Anthropic Claude (`claude-sonnet-4-20250514`) |
| Storage | In-memory (JavaScript Map / Object) |
| Frontend | Vanilla HTML + CSS + JS |
| Fonts | Bebas Neue + DM Mono |
| Database | **None** |

---

## 💡 Features

- **Multi-session support** — different session IDs run in parallel
- **Timeline view** — visual chronological log with drift markers
- **Live stability bar** — animated 0–100 consistency score
- **Context tags** — categorize inputs (career, mood, learning, etc.)
- **Retro-futuristic UI** — scanline effects, neon accents, terminal aesthetic
- **Ctrl+Enter** to submit quickly

---

## ⚠️ Notes

- Memory is **in-process only** — restarting the server clears all sessions
- Suitable for demo/hackathon use; for production, add a cache layer (Redis)
- No auth — session IDs are user-provided strings

---

## 👤 Author

**nikhilender chennaram** · HackForge Codeathon 2025 · 185 Participants