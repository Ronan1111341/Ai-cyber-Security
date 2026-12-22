// Greeter demo: draws the dashboard and the intruder's screens from the visit model in sim.js.
{
  const G = window.Greeter;
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const app = { key: 'human', ms: 0, started: false, playing: false, speed: 1, lastI: -2, lastScrP: -1, done: false };

  /* ---------- network map ---------- */
  const REAL = [[110, 165], [175, 128], [242, 152], [122, 245], [188, 215], [252, 232], [165, 292], [58, 205]];
  const REAL_E = [[0, 1], [1, 2], [0, 4], [1, 4], [2, 4], [2, 5], [0, 3], [3, 4], [4, 5], [3, 6], [4, 6], [5, 6], [7, 0], [7, 3]];
  const TWIN = [[420, 168], [488, 136], [556, 162], [432, 248], [500, 218], [570, 238], [505, 292], [610, 200]];
  const TWIN_E = [[0, 1], [1, 2], [0, 4], [1, 4], [2, 4], [2, 5], [0, 3], [3, 4], [4, 5], [3, 6], [4, 6], [5, 6], [2, 7], [5, 7]];
  const GREET = [320, 82];
  const POS = { outside: [612, 26], door: GREET, twin: TWIN[1], twin2: TWIN[0], deep: TWIN[4] };

  const net = $('net');
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || net).appendChild(e); return e; };

  net.innerHTML = `<defs>
    <radialGradient id="gG"><stop offset="0" stop-color="#2fd5b5" stop-opacity=".55"/><stop offset="1" stop-color="#2fd5b5" stop-opacity="0"/></radialGradient>
    <radialGradient id="gR"><stop offset="0" stop-color="#ff5a5f" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a5f" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;
  const gEdges = el('g', {});
  REAL_E.forEach(([a, b]) => el('line', { x1: REAL[a][0], y1: REAL[a][1], x2: REAL[b][0], y2: REAL[b][1], stroke: '#2a8f7e', 'stroke-width': 1.6, 'stroke-opacity': .75 }, gEdges));
  TWIN_E.forEach(([a, b]) => el('line', { x1: TWIN[a][0], y1: TWIN[a][1], x2: TWIN[b][0], y2: TWIN[b][1], stroke: '#53627c', 'stroke-width': 1.5 }, gEdges));
  const realLinks = [1, 2].map(k => el('line', { x1: GREET[0], y1: GREET[1] + 14, x2: REAL[k][0], y2: REAL[k][1], stroke: '#2fd5b5', 'stroke-width': 2.2, filter: 'url(#glow)' }, gEdges));
  [0, 1].forEach(k => el('line', { x1: GREET[0], y1: GREET[1] + 14, x2: TWIN[k][0], y2: TWIN[k][1], stroke: '#53627c', 'stroke-width': 1.6 }, gEdges));
  const twinGlow = el('circle', { cx: 500, cy: 215, r: 120, fill: 'url(#gR)', opacity: 0 });
  REAL.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 9, fill: '#14233a', stroke: '#8fb3c4', 'stroke-width': 1.6 }));
  const twinNodes = TWIN.map(([x, y]) => el('circle', { cx: x, cy: y, r: 9, fill: '#14233a', stroke: '#8a97ad', 'stroke-width': 1.6 }));

  const lock = (x, y, color) => { const g = el('g', { transform: `translate(${x - 8},${y - 30})` }); el('rect', { x: 1, y: 7, width: 14, height: 11, rx: 2, fill: color }, g); el('path', { d: 'M4 7V5a4 4 0 0 1 8 0v2', fill: 'none', stroke: color, 'stroke-width': 2 }, g); return g; };
  lock(175, 128, '#2fd5b5');
  const t = (x, y, s, attrs) => { const e = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-size': 13, fill: '#93a4bd' }, attrs || {})); e.textContent = s; return e; };
  t(175, 86, 'safe', { fill: '#2fd5b5' });
  const locked = el('g', { opacity: .35 });
  locked.appendChild(lock(252, 232, '#8fa1bb'));
  const lockedTxt = t(252, 262, 'locked'); locked.appendChild(lockedTxt);
  t(160, 322, 'real systems', { fill: '#e7eef7', 'font-size': 15, 'font-weight': 600 });
  t(512, 322, 'twin business', { fill: '#e7eef7', 'font-size': 15, 'font-weight': 600 });
  t(612, 12, 'internet', { 'font-size': 11 });

  const gRed = el('g', {});
  const redA = el('line', { x1: POS.outside[0], y1: POS.outside[1], x2: GREET[0], y2: GREET[1], stroke: '#ff5a5f', 'stroke-width': 2.4, opacity: 0, filter: 'url(#glow)' }, gRed);
  const redB = el('line', { x1: GREET[0], y1: GREET[1], x2: GREET[0], y2: GREET[1], stroke: '#ff5a5f', 'stroke-width': 2.4, opacity: 0, filter: 'url(#glow)' }, gRed);

  // Greeter node
  const gGreet = el('g', {});
  const halo = el('circle', { cx: GREET[0], cy: GREET[1], r: 46, fill: 'url(#gG)' }, gGreet);
  el('ellipse', { cx: GREET[0], cy: GREET[1] + 18, rx: 36, ry: 11, fill: '#123b3d', stroke: '#2fd5b5', 'stroke-width': 1.5 }, gGreet);
  el('rect', { x: GREET[0] - 15, y: GREET[1] - 26, width: 30, height: 42, rx: 3, fill: '#174f4c', stroke: '#2fd5b5', 'stroke-width': 2 }, gGreet);
  el('path', { d: `M${GREET[0] - 9} ${GREET[1] - 21}l16 4v35l-16 -2z`, fill: '#2fd5b5', 'fill-opacity': .35, stroke: '#2fd5b5', 'stroke-width': 1.4 }, gGreet);
  el('circle', { cx: GREET[0] + 3, cy: GREET[1] - 2, r: 1.8, fill: '#e7eef7' }, gGreet);
  t(GREET[0], GREET[1] + 48, 'Greeter', { fill: '#e7eef7', 'font-size': 15, 'font-weight': 600 });
  const riskT = t(GREET[0] + 70, GREET[1] - 18, '', { fill: '#f5b041', 'font-size': 12, 'font-weight': 600 });

  // particles and intruder
  const gPart = el('g', {});
  const gIn = el('g', { opacity: 0 });
  el('circle', { r: 26, fill: 'url(#gR)' }, gIn);
  const ring = el('circle', { r: 13, fill: 'none', stroke: '#ff5a5f', 'stroke-width': 1.5, opacity: .7 }, gIn);
  el('circle', { r: 8, fill: '#ff5a5f', filter: 'url(#glow)' }, gIn);
  const inLabel = el('text', { y: -20, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: '#ff7b7f' }, gIn);
  inLabel.textContent = 'intruder';
  const cur = { x: POS.outside[0], y: POS.outside[1] };
  const parts = [];
  let partClock = 0;

  /* ---------- static lists ---------- */
  const BEACON = '<svg viewBox="0 0 24 24"><path d="M7 20h10M8 20v-7a4 4 0 0 1 8 0v7M12 3v2M4.5 6l1.5 1.5M19.5 6 18 7.5M2 12h2M20 12h2"/></svg>';
  $('beacons').innerHTML = Array.from({ length: 8 }, () => BEACON).join('');
  const beaconEls = [...$('beacons').children];

  const CAPS = {
    login: () => `risk ${G.SCENARIOS[app.key].risk}, routed to the twin`,
    check: () => 'recording and analysis started',
    account: () => 'every detail they type is recorded',
    build: () => 'personal honeypot being built',
    vpn: () => 'their next address will be logged',
    reconnect: () => 'both addresses linked to one visitor',
    policy: () => 'reading time measured',
    tfa: () => 'device and timing logged',
    files: () => 'every file tagged with a beacon'
  };

  function buildTimeline() {
    $('timeline').innerHTML = G.STEPS.map((s, i) =>
      `<li id="st${i}"><button data-i="${i}" aria-label="Jump to ${esc(s.label)}"><span class="dot"></span><span class="lb"><span>${esc(s.label)}</span><span class="t" id="stt${i}"></span></span></button></li>`).join('');
    $('profile').innerHTML = G.PROFILE_ROWS.map(([k, l]) => `<div><dt>${esc(l)}</dt><dd id="pf_${k}"></dd></div>`).join('');
    $('strip').innerHTML = G.STEPS.map((s, i) => `<div class="scr" id="scr${i}" aria-label="Intruder screen: ${esc(s.label)}"></div>`).join('');
  }

  /* ---------- intruder screens ---------- */
  function typed(str, q) { const n = Math.round(str.length * clamp(q, 0, 1)); return esc(str.slice(0, n)); }

  function screen(id, p) {
    const s = G.SCENARIOS[app.key];
    const co = G.COMPANY, host = 'portal.brightwater.example';
    let url = host, body = '';
    if (id === 'login') {
      body = `<h3>${co} · staff portal</h3>
        <div class="fld">username <span>${typed(s.user, p * 2.2)}</span></div>
        <div class="fld">password <span>${typed(s.form.password, p * 2.2 - 0.6)}</span></div>
        <div class="btn">${p > .6 ? 'Signing in…' : 'Sign in'}</div>`;
    } else if (id === 'check') {
      url = host + '/verify';
      body = `<p><b>Security check, please wait</b></p><div class="spin"></div><p class="mute">This helps keep your account safe.</p>`;
    } else if (id === 'account') {
      url = host + '/setup';
      const q = clamp(p / s.typing, 0, 1) * 4;
      const f = s.form;
      body = `<h3>Set up your account</h3>
        <div class="fld">new password <span>${typed(f.password, q)}</span></div>
        <div class="fld">recovery email <span>${typed(f.email, q - 1)}</span></div>
        <div class="fld">phone <span>${typed(f.phone, q - 2)}</span></div>
        <div class="fld">2FA app <span>${typed(f.tfa, q - 3)}</span></div>`;
    } else if (id === 'build') {
      url = host + '/setup/applying';
      body = `<p><b>Your new password is being applied.</b><br>This can take up to 5 minutes.</p><div class="pbar"><i style="width:${Math.round(8 + p * 70)}%"></i></div>`;
    } else if (id === 'vpn') {
      url = host + '/signin';
      body = `<svg class="warn" viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h.01"/></svg><p><b>Logins are not allowed from VPN connections.</b><br>Please reconnect.</p><div class="btn">Reconnect</div>`;
    } else if (id === 'reconnect') {
      url = host + '/signin';
      body = `<h3>Welcome back, ${esc(s.user)}</h3><p class="mute">Signed in from a new connection.</p><div class="btn">${p > .5 ? 'Loading…' : 'Continue'}</div>`;
    } else if (id === 'policy') {
      url = host + '/policy';
      body = `<h3>Acceptable use policy</h3>
        <div class="pol">1. Purpose. This policy sets out how staff of ${co} may use company systems, data and devices. 2. Access. Accounts are personal and must not be shared. 3. Data. Customer and financial records are confidential and must be handled in line with the privacy policy…</div>
        <div class="chk"><i class="${p > .55 ? 'on' : ''}">${p > .55 ? '✓' : ''}</i>I have read and agree</div>`;
    } else if (id === 'tfa') {
      url = host + '/verify/2fa';
      const code = '482913', n = Math.round(clamp(p * 1.6, 0, 1) * 6);
      body = `<p><b>Enter the 6-digit code</b><br><span class="mute">from your authenticator app</span></p><div class="otp">${[...code].map((c, i) => `<span>${i < n ? c : ''}</span>`).join('')}</div><p class="mute">Check ${p > .5 ? '2' : '1'} of 2</p>`;
    } else if (id === 'files') {
      url = host + '/drives/' + s.target.toLowerCase();
      const rows = s.folders.slice(0, 4).map((f, k) => {
        const pr = clamp((p - k * 0.14) / 0.55, 0, 1);
        return `<em>${esc(f[0])} / ${esc(f[1])}</em><div class="pbar"><i style="width:${Math.round(pr * 100)}%"></i></div>`;
      }).join('');
      body = `<p class="mute">Shared drives</p><div class="fl">${rows}</div><p class="mute">Downloading… ${Math.round(clamp(p, 0, 1) * 100)}%</p>`;
    }
    return `<div class="win"><div class="bar"><i></i><i></i><i></i><span>${esc(url)}</span></div><div class="bd">${body}</div></div>`;
  }

  function drawScreen(i, p, state) {
    const id = G.STEPS[i].id;
    const c = $('scr' + i);
    c.innerHTML = screen(id, p) + `<div class="cap"><b>Greeter</b>${esc(CAPS[id](state))}</div>`;
  }

  /* ---------- render ---------- */
  function render(force) {
    const loc = app.started ? G.locate(app.key, app.ms) : { i: -1, p: 0 };
    const s = G.stateAt(app.key, loc.i, loc.p);
    const sc = G.SCENARIOS[app.key];
    $('clock').textContent = G.fmtClock(s.clock);
    $('who').textContent = sc.name;
    $('who').classList.toggle('on', s.i >= 0);
    const noteH = s.i < 0 ? 'Press <b>Run simulated intrusion</b> to replay a visit by a ' + esc(sc.name.toLowerCase()) + '.' : '<b>' + esc(G.STEPS[s.i].label) + '.</b> ' + esc(s.note);
    if (noteH !== app.noteH) { $('note').innerHTML = noteH; app.noteH = noteH; }

    G.STEPS.forEach((st, i) => {
      const li = $('st' + i);
      const done = i < s.i || s.done;
      li.className = done ? 'done' : (i === s.i ? 'now' : '');
      $('stt' + i).textContent = (i <= s.i) ? G.fmtClock(G.step(app.key, i).t) : '';
    });

    G.PROFILE_ROWS.forEach(([k]) => { const dd = $('pf_' + k); const v = s.profile[k]; if (dd.textContent !== v.v) dd.textContent = v.v; dd.classList.toggle('fresh', v.fresh && !s.done); });
    $('confBar').style.width = s.conf + '%';
    $('confNum').textContent = s.conf + '%';
    $('recNum').textContent = s.rec.toLocaleString('en-AU');
    beaconEls.forEach((b, k) => b.classList.toggle('lit', k < s.bea));
    $('rate').textContent = s.i === G.STEPS.length - 1 && !s.done ? (app.key === 'ai' ? '3 records/s' : '1 record/s') : 'throttled';
    const calls = s.calls.map(c => `<li>${esc(c)}</li>`).join('');
    if ($('calls').innerHTML !== calls) $('calls').innerHTML = calls;

    riskT.textContent = s.i >= 0 ? 'risk ' + s.risk : '';
    gIn.setAttribute('opacity', s.i >= 0 ? 1 : 0);
    locked.setAttribute('opacity', s.i >= 0 && (s.i > 0 || s.p > .4) ? 1 : .35);
    lockedTxt.textContent = s.i >= 0 && (s.i > 0 || s.p > .4) ? 'locked' : '';
    twinGlow.setAttribute('opacity', s.i >= 1 ? .35 : 0);
    app.target = POS[s.i < 0 ? 'outside' : s.pos];
    app.state = s;

    // screens: redraw all on step change, the live one as it moves
    if (s.i !== app.lastI || force) {
      G.STEPS.forEach((st, i) => {
        const c = $('scr' + i);
        c.className = 'scr' + (i < s.i || s.done ? ' seen' : '') + (i === s.i && !s.done ? ' now' : '');
        drawScreen(i, i < s.i || s.done ? 1 : (i === s.i ? s.p : 0), s);
      });
      if (s.i >= 0 && !s.done) {
        const c = $('scr' + s.i), strip = $('strip');
        strip.scrollTo({ left: c.offsetLeft - strip.offsetLeft - 4, behavior: reduce ? 'auto' : 'smooth' });
      }
      app.lastI = s.i; app.lastScrP = s.p;
    } else if (s.i >= 0 && Math.abs(s.p - app.lastScrP) > 0.02) {
      drawScreen(s.i, s.p, s); app.lastScrP = s.p;
    }

    if (s.done && !app.done) { app.done = true; app.playing = false; showReport(); }
    updateRun();
  }

  function showReport() {
    const r = G.report(app.key), sc = G.SCENARIOS[app.key], s = app.state;
    const prof = G.PROFILE_ROWS.map(([k, l]) => `<li><b>${esc(l)}:</b> ${esc(s.profile[k].v)}</li>`).join('');
    $('report').innerHTML = `<h2>Visit report: ${esc(sc.name.toLowerCase())}</h2>
      <p class="lead">Greeter kept the visitor busy inside the twin business for ${r.minutes} minutes. No real system or real record was touched. Sample report from a simulated visit.</p>
      <div class="kpis">
        <div><b>${esc(r.clock)}</b><span>time inside the twin</span></div>
        <div class="g"><b>${r.realData}</b><span>real records reached</span></div>
        <div><b>${r.records.toLocaleString('en-AU')}</b><span>fake records taken</span></div>
        <div class="a"><b>${r.beacons}</b><span>beacon files taken</span></div>
        <div class="a"><b>${r.calls}</b><span>beacons called home</span></div>
        <div><b>${r.conf}%</b><span>profile confidence</span></div>
      </div>
      <div class="cols">
        <div><h3>Attacker profile</h3><ul>${prof}</ul></div>
        <div><h3>Pushed to the real network</h3><ul>${r.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <h3 style="margin-top:12px">Evidence pack</h3><p class="pack">Recording, addresses, the details they entered, beacon calls and this profile, packaged for ReportCyber or police. It waits for the owner to lodge; nothing is sent by itself.</p></div>
      </div>`;
    $('report').hidden = false;
  }

  function updateRun() {
    const b = $('runBtn').querySelector('span');
    const path = $('runBtn').querySelector('path');
    if (app.playing) { b.textContent = 'Pause'; path.setAttribute('d', 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'); }
    else { b.textContent = app.started && !app.done ? 'Resume' : (app.done ? 'Run it again' : 'Run simulated intrusion'); path.setAttribute('d', 'M7 4.5v15l12-7.5z'); }
  }

  function reset() {
    app.ms = 0; app.started = false; app.playing = false; app.done = false; app.lastI = -2;
    $('report').hidden = true;
    parts.splice(0).forEach(p => p.e.remove());
    cur.x = POS.outside[0]; cur.y = POS.outside[1];
    $('blurb').textContent = G.SCENARIOS[app.key].blurb;
    render(true);
    $('strip').scrollTo({ left: 0 });
  }

  /* ---------- loop ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(100, now - last); last = now;
    if (app.playing) { app.ms += dt * app.speed; render(); }
    const tg = app.target || POS.outside;
    const k = reduce ? 1 : 1 - Math.pow(0.002, dt / 1000);
    cur.x += (tg[0] - cur.x) * k; cur.y += (tg[1] - cur.y) * k;
    gIn.setAttribute('transform', `translate(${cur.x.toFixed(1)},${cur.y.toFixed(1)})`);
    ring.setAttribute('r', 12 + 3 * Math.sin(now / 300));
    const s = app.state || {};
    const inside = s.i >= 0;
    redA.setAttribute('opacity', inside ? .85 : 0);
    redB.setAttribute('x2', cur.x.toFixed(1)); redB.setAttribute('y2', cur.y.toFixed(1));
    redB.setAttribute('opacity', inside && s.pos !== 'outside' && s.pos !== 'door' ? .85 : 0);
    halo.setAttribute('r', 44 + 4 * Math.sin(now / 500));

    // data trickling from the twin to the intruder during the file step
    if (app.playing && !reduce && s.i === G.STEPS.length - 1 && s.p > .08 && !s.done) {
      partClock += dt * app.speed;
      const every = app.key === 'ai' ? 140 : 320;
      while (partClock > every) {
        partClock -= every;
        const from = TWIN[[0, 2, 3, 5, 6, 7][Math.floor(Math.random() * 6)]];
        const beacon = Math.random() < .18;
        const e = el('circle', { r: beacon ? 3.6 : 2.4, fill: beacon ? '#f5b041' : '#9fe8d9' }, gPart);
        parts.push({ e, x0: from[0], y0: from[1], t: 0 });
      }
    }
    for (let n = parts.length - 1; n >= 0; n--) {
      const p = parts[n]; p.t += dt / 1400;
      if (p.t >= 1) { p.e.remove(); parts.splice(n, 1); continue; }
      p.e.setAttribute('cx', (p.x0 + (cur.x - p.x0) * p.t).toFixed(1));
      p.e.setAttribute('cy', (p.y0 + (cur.y - p.y0) * p.t).toFixed(1));
    }
    requestAnimationFrame(frame);
  }

  /* ---------- controls ---------- */
  buildTimeline();
  $('runBtn').addEventListener('click', () => {
    if (app.done) reset();
    if (app.playing) app.playing = false;
    else { app.started = true; app.playing = true; }
    render();
  });
  $('resetBtn').addEventListener('click', reset);
  $('speedBtn').addEventListener('click', () => {
    app.speed = app.speed === 1 ? 2 : app.speed === 2 ? 4 : 1;
    $('speedBtn').textContent = app.speed + '×';
  });
  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
    app.key = b.dataset.k;
    document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    reset();
  }));
  $('timeline').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    const i = +b.dataset.i;
    app.started = true; app.done = false; $('report').hidden = true;
    app.ms = G.startMs(app.key, i) + 1;
    render();
  });
  const stepStrip = dir => { const strip = $('strip'); const w = strip.firstElementChild.offsetWidth + 14; strip.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' }); };
  $('prevS').addEventListener('click', () => stepStrip(-1));
  $('nextS').addEventListener('click', () => stepStrip(1));
  $('strip').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') stepStrip(-1); if (e.key === 'ArrowRight') stepStrip(1); });
  $('strip').tabIndex = 0;

  reset();
  requestAnimationFrame(frame);
}
