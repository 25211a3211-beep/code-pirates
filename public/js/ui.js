// ============================================================
//  ui.js — All DOM rendering & UI helpers
// ============================================================

const UI = (() => {

  // ── Agent status ──────────────────────────────────────────
  function setStatus(state, label) {
    const dot = document.getElementById('agentDot');
    const lbl = document.getElementById('agentLabel');
    dot.className = 'agent-dot ' + state;
    lbl.textContent = label;
  }

  // ── Loader ────────────────────────────────────────────────
  const LOADER_MSGS = [
    'Reading memory traces...',
    'Comparing behavioral patterns...',
    'Scanning for context drift...',
    'Generating recommendations...',
    'Finalizing analysis...'
  ];
  let _loaderInterval = null;

  function showLoader() {
    const overlay = document.getElementById('loaderOverlay');
    const msg = document.getElementById('loaderMsg');
    overlay.classList.remove('hidden');
    let i = 0;
    msg.textContent = LOADER_MSGS[0];
    _loaderInterval = setInterval(() => {
      i = (i + 1) % LOADER_MSGS.length;
      msg.style.opacity = 0;
      setTimeout(() => { msg.textContent = LOADER_MSGS[i]; msg.style.opacity = 1; }, 150);
    }, 1200);
  }

  function hideLoader() {
    clearInterval(_loaderInterval);
    document.getElementById('loaderOverlay').classList.add('hidden');
  }

  // ── Toast ─────────────────────────────────────────────────
  let _toastTimer = null;
  function toast(msg, type = '') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'toast ' + type;
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => { el.classList.add('hidden'); }, 3200);
  }

  // ── Hero metrics ──────────────────────────────────────────
  function updateHeroMetrics(count, drifts, stability) {
    document.getElementById('heroMemory').textContent    = count;
    document.getElementById('heroDrifts').textContent   = drifts;
    document.getElementById('heroStability').textContent = stability !== null ? stability : '—';
  }

  function updateSessionInfo(sessionId, count) {
    document.getElementById('currentSession').textContent = sessionId || '—';
    document.getElementById('entryCount').textContent     = count;
  }

  // ── Output panel ──────────────────────────────────────────
  function renderAnalysis(analysis, sessionId) {
    document.getElementById('outputIdle').style.display = 'none';

    const content = document.getElementById('outputContent');
    content.classList.remove('hidden');

    document.getElementById('outputSessionTag').textContent = sessionId;

    // Drift / stable banners
    const driftBanner  = document.getElementById('driftBanner');
    const stableBanner = document.getElementById('stableBanner');

    if (analysis.drift_detected) {
      driftBanner.classList.remove('hidden');
      stableBanner.classList.add('hidden');
      document.getElementById('driftExplanation').textContent = analysis.drift_explanation || '';
    } else {
      driftBanner.classList.add('hidden');
      stableBanner.classList.remove('hidden');
    }

    // Text blocks
    document.getElementById('obsText').textContent     = analysis.observation    || '—';
    document.getElementById('patternText').textContent = analysis.pattern        || '—';
    document.getElementById('themeText').textContent   = analysis.dominant_theme || '—';

    // Stability bar
    const score = Math.max(0, Math.min(100, parseInt(analysis.stability_score) || 0));
    document.getElementById('stabilityFill').style.width = score + '%';
    document.getElementById('stabilityNum').textContent  = score;

    // Recommendations
    const recs = analysis.updated_recommendations || [];
    const list = document.getElementById('recsList');
    list.innerHTML = recs.map(r => `<li>${esc(r)}</li>`).join('');

    // Status dot
    if (analysis.drift_detected) setStatus('drift', 'DRIFT');
    else setStatus('stable', 'STABLE');
  }

  // ── Timeline ──────────────────────────────────────────────
  function renderTimeline(entries, sessionId) {
    document.getElementById('tlSession').textContent = sessionId || '—';
    const list = document.getElementById('timelineList');

    if (!entries || !entries.length) {
      list.innerHTML = '<div class="tl-empty">No memory entries yet. Submit inputs from the Dashboard.</div>';
      return;
    }

    const reversed = [...entries].reverse();
    list.innerHTML = reversed.map((e, idx) => {
      const isLast = idx === reversed.length - 1;
      const d = new Date(e.timestamp);
      const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const tags = (e.tags || []).map(t => `<span class="tl-tag">${esc(t)}</span>`).join('');
      const driftFlag = e.drift ? '<span class="tl-drift-flag">⚡ DRIFT</span>' : '';
      const connector = isLast ? '' : '<div class="tl-connector"></div>';

      return `
        <div class="tl-entry">
          <div class="tl-line">
            <div class="tl-dot ${e.drift ? 'drift' : ''}"></div>
            ${connector}
          </div>
          <div class="tl-body ${e.drift ? 'drift' : ''}">
            <div class="tl-meta">
              <span class="tl-time">${esc(time)}</span>
              <div class="tl-tag-list">${tags}</div>
              ${driftFlag}
            </div>
            <div class="tl-text">${esc(e.userInput)}</div>
          </div>
        </div>`;
    }).join('');
  }

  // ── Helpers ───────────────────────────────────────────────
  function esc(str) {
    return String(str || '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
      .replace(/\n/g,'<br/>');
  }

  return {
    setStatus, showLoader, hideLoader, toast,
    updateHeroMetrics, updateSessionInfo,
    renderAnalysis, renderTimeline
  };
})();