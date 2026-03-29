// ============================================================
//  api.js — Frontend API Client
//  All fetch calls to the Express backend
// ============================================================

const API = (() => {
  const BASE = '';  // same origin — Express serves both

  async function analyze(sessionId, userInput, tags) {
    const res = await fetch(`${BASE}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, userInput, tags })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');
    return data;
  }

  async function getMemory(sessionId) {
    const res = await fetch(`${BASE}/api/memory/${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');
    return data;
  }

  async function clearMemory(sessionId) {
    const res = await fetch(`${BASE}/api/memory/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');
    return data;
  }

  async function getStats(sessionId) {
    const res = await fetch(`${BASE}/api/stats/${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Server error');
    return data;
  }

  return { analyze, getMemory, clearMemory, getStats };
})();