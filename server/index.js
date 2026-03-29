// ============================================================
//  DRIFTSENSE — Express Backend
//  In-memory storage (no database)
//  Routes: POST /api/analyze  GET /api/memory/:sessionId  DELETE /api/memory/:sessionId
// ============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ── In-Memory Store ─────────────────────────────────────────
// Structure: { [sessionId]: [ ...entries ] }
const memoryStore = {};

function getSession(sessionId) {
  if (!memoryStore[sessionId]) memoryStore[sessionId] = [];
  return memoryStore[sessionId];
}

function buildHistorySummary(entries) {
  if (!entries.length) return 'No previous inputs. This is the first entry.';
  return entries.map((e, i) => {
    return `[Entry ${i + 1} @ ${new Date(e.timestamp).toLocaleTimeString()}]\nInput: "${e.userInput}"\nTags: ${(e.tags || []).join(', ') || 'none'}`;
  }).join('\n\n');
}

// ── Claude API helper ────────────────────────────────────────
async function callClaude(systemPrompt, userPrompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Claude API error ${response.status}`);
  }

  const data = await response.json();
  const raw = data.content?.[0]?.text || '';
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// ── SYSTEM PROMPT ────────────────────────────────────────────
const SYSTEM_PROMPT = `You are DriftSense, an intelligent behavioral memory agent.

Your job:
1. Analyze the user's CURRENT input against their full memory history
2. Detect if their preferences, behavior, or context has meaningfully SHIFTED (drifted)
3. Explain WHY the shift happened if detected
4. Provide updated recommendations

Respond ONLY in this exact JSON (no markdown fences, no extra text):
{
  "observation": "1-2 sentence summary of what the user is currently expressing",
  "pattern": "1-2 sentence description of the pattern across all inputs",
  "drift_detected": true or false,
  "drift_explanation": "If drift detected: explain why preferences shifted. Empty string if not.",
  "updated_recommendations": ["rec 1", "rec 2", "rec 3"],
  "stability_score": <integer 0-100 representing behavioral consistency, 100=fully stable>,
  "dominant_theme": "one short phrase describing the user's overall behavioral theme"
}`;

// ── ROUTES ───────────────────────────────────────────────────

// POST /api/analyze
// Body: { sessionId, userInput, tags[] }
app.post('/api/analyze', async (req, res) => {
  try {
    const { sessionId, userInput, tags = [] } = req.body;

    if (!sessionId || !userInput) {
      return res.status(400).json({ error: 'sessionId and userInput are required.' });
    }
    if (!ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set on server.' });
    }

    const session = getSession(sessionId);
    const historySummary = buildHistorySummary(session);

    const userPrompt = `Memory History:\n${historySummary}\n\n---\n\nNEW INPUT:\n"${userInput}"\nTags: ${tags.join(', ') || 'none'}\n\nAnalyze vs history and detect drift.`;

    const result = await callClaude(SYSTEM_PROMPT, userPrompt);

    // Save to in-memory store
    const entry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      userInput,
      tags,
      drift: result.drift_detected,
      stability: result.stability_score
    };
    session.push(entry);

    return res.json({
      success: true,
      entry,
      analysis: result,
      memoryCount: session.length
    });

  } catch (err) {
    console.error('[/api/analyze]', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/memory/:sessionId  — fetch all memory for a session
app.get('/api/memory/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = getSession(sessionId);
  return res.json({ sessionId, entries: session, count: session.length });
});

// DELETE /api/memory/:sessionId  — clear memory for a session
app.delete('/api/memory/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  memoryStore[sessionId] = [];
  return res.json({ success: true, message: 'Memory cleared.' });
});

// GET /api/stats/:sessionId  — session stats
app.get('/api/stats/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = getSession(sessionId);
  const drifts = session.filter(e => e.drift).length;
  const tagCount = {};
  for (const e of session) {
    for (const t of (e.tags || [])) tagCount[t] = (tagCount[t] || 0) + 1;
  }
  const topTag = Object.entries(tagCount).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const lastStability = session.length ? session[session.length - 1].stability : null;
  return res.json({ count: session.length, drifts, topTag, lastStability });
});

// Fallback: serve index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ── START ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🧠 DriftSense running at http://localhost:${PORT}`);
  console.log(`   API Key: ${ANTHROPIC_API_KEY ? '✅ set' : '❌ missing — add to .env'}\n`);
});