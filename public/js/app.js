// ============================================================
//  app.js — Main Controller
//  Wires nav, submit, clear, timeline refresh
// ============================================================

(function () {

  // ── State ─────────────────────────────────────────────────
  let currentSession = '';
  let driftCount = 0;
  let lastStability = null;

  // ── Nav ───────────────────────────────────────────────────
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const view = item.dataset.view;
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      item.classList.add('active');
      document.getElementById('view-' + view).classList.add('active');

      if (view === 'timeline' && currentSession) refreshTimeline();
    });
  });

  // ── Submit ────────────────────────────────────────────────
  document.getElementById('submitBtn').addEventListener('click', handleSubmit);
  document.getElementById('userInput').addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === 'Enter') handleSubmit();
  });

  async function handleSubmit() {
    const sessionId = document.getElementById('sessionId').value.trim();
    const userInput  = document.getElementById('userInput').value.trim();
    const rawTags    = document.getElementById('contextTags').value;
    const tags = rawTags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);

    if (!sessionId) {
      highlight('sessionId');
      UI.toast('Please enter a Session ID.', 'error'); return;
    }
    if (!userInput) {
      highlight('userInput');
      UI.toast('Please enter your thought / preference.', 'error'); return;
    }

    currentSession = sessionId;
    document.getElementById('submitBtn').disabled = true;
    UI.setStatus('thinking', 'THINKING');
    UI.showLoader();

    try {
      const result = await API.analyze(sessionId, userInput, tags);

      if (result.analysis.drift_detected) driftCount++;
      lastStability = result.analysis.stability_score;

      UI.renderAnalysis(result.analysis, sessionId);
      UI.updateSessionInfo(sessionId, result.memoryCount);
      UI.updateHeroMetrics(result.memoryCount, driftCount, lastStability);

      document.getElementById('userInput').value    = '';
      document.getElementById('contextTags').value  = '';

      UI.toast(result.analysis.drift_detected
        ? '⚡ Drift detected in your behavior!'
        : '✓ Analysis complete — behavior stable.', result.analysis.drift_detected ? 'error' : 'success');

    } catch (err) {
      console.error(err);
      UI.toast('Error: ' + err.message, 'error');
      UI.setStatus('idle', 'IDLE');
    } finally {
      UI.hideLoader();
      document.getElementById('submitBtn').disabled = false;
    }
  }

  // ── Clear Memory ──────────────────────────────────────────
  document.getElementById('clearBtn').addEventListener('click', async () => {
    if (!currentSession) { UI.toast('No active session to clear.', 'error'); return; }
    if (!confirm(`Clear all memory for session "${currentSession}"?`)) return;

    try {
      await API.clearMemory(currentSession);
      driftCount = 0;
      lastStability = null;
      UI.updateHeroMetrics(0, 0, null);
      UI.updateSessionInfo(currentSession, 0);
      UI.renderTimeline([], currentSession);
      document.getElementById('outputIdle').style.display = '';
      document.getElementById('outputContent').classList.add('hidden');
      UI.setStatus('idle', 'IDLE');
      UI.toast('Memory cleared.', 'success');
    } catch (err) {
      UI.toast('Error: ' + err.message, 'error');
    }
  });

  // ── Timeline Refresh ──────────────────────────────────────
  async function refreshTimeline() {
    if (!currentSession) return;
    try {
      const data = await API.getMemory(currentSession);
      UI.renderTimeline(data.entries, currentSession);
    } catch (err) {
      console.error('Timeline refresh failed', err);
    }
  }

  // ── Field highlight helper ────────────────────────────────
  function highlight(id) {
    const el = document.getElementById(id);
    el.style.borderColor = 'var(--accent2)';
    el.focus();
    setTimeout(() => { el.style.borderColor = ''; }, 1500);
  }

  // ── Init ─────────────────────────────────────────────────
  UI.setStatus('idle', 'IDLE');

})();