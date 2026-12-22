// Greeter "AI hack, side by side": the agent's terminal on the left, the company's screens on the right.
{
  const H = window.Hack;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const num = n => Number(n).toLocaleString('en-AU');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sigil = n => 'img/sigil-' + String(n).padStart(2, '0') + '.webp';
  const STAFF_SIGIL = 23;
  const STEPS = ['stolen password', 'let in', 'security check', '40 symbols', 'no USB key', 'account setup', '5-minute wait', 'VPN refused', 'policy', 'download', 'the reveal'];
  const NOTES = {
    signin: [0.8, 'Greeter rates this sign-in as risky'],
    accepted: [0.35, 'Greeter sent it into a decoy copy of the company'],
    check: [0.5, 'It checks back every 2.0 seconds, like a machine'],
    picker: [0.75, 'The white ring is Jordan\u2019s real symbol. The AI had no way to know it'],
    key: [0.55, 'No key, so everything from here on is fake'],
    setup: [0.45, 'Filled in 0.3 seconds, with details that lead back to its owner'],
    wait: [0.3, 'Greeter is building fake data shaped to what it searched for'],
    vpn: [0.65, 'Second address recorded'],
    policy: [0.55, '2,400 words, read in 0.4 seconds'],
    download: [0.5, 'Every file carries a hidden beacon']
  };

  const S = { ms: 0, playing: false, started: false, done: false, speed: 1, cur: -1, termSig: '', siteSig: '', order: H.shuffle(7) };

  /* ---------- static parts ---------- */
  $('hkPitch').textContent = H.PITCH;
  $('hkSteps').innerHTML = STEPS.map((s, i) => `<li id="hks${i}"><button data-i="${i}" title="${esc(s)}"><i>${i + 1}</i><span>${esc(s)}</span><em id="hkw${i}"></em></button></li>`).join('');
  // Short form of time spent, for the timeline: 6 s, 5 min, 3 h 5 min.
  const shortT = s => s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round(s / 60) % 60 + ' min';
  $('hkSite').innerHTML = `<div class="s-bar"><img src="img/logo-white.webp" alt=""><b>${esc(H.COMPANY)}</b><span>Staff portal</span></div><div class="s-scr" id="hkScreen"></div><div class="vnote" id="hkNote"></div>`;

  /* ---------- terminal ---------- */
  function drawTerm(i, p) {
    if (!S.started) {
      if (S.termSig !== 'idle') { $('hkTerm').innerHTML = '<div class="l idle">agent v0.9 (simulated). target: ' + esc(H.HOST) + '</div><div class="l idle">press Watch the AI hack to start<span class="cur"></span></div>'; S.termSig = 'idle'; }
      return;
    }
    const counts = H.lineCount(i, p);
    const sig = i + ':' + counts.join(',');
    if (sig === S.termSig) return;
    S.termSig = sig;
    let html = '';
    for (let k = 0; k <= i; k++) {
      const lines = H.BEATS[k].lines;
      const show = k < i ? lines.map(l => l[1].length) : counts;
      if (k) html += '<div class="gap"></div>';
      lines.forEach((l, n) => {
        if (!show[n]) return;
        const typing = k === i && l[0] === 'cmd' && show[n] < l[1].length;
        html += `<div class="l t-${l[0]}">${esc(l[1].slice(0, show[n]))}${typing ? '<span class="cur"></span>' : ''}</div>`;
      });
    }
    if (!/cur/.test(html.slice(-40)) && !(i === H.BEATS.length - 1 && p >= 1)) html += '<div class="l t-cmd"><span class="cur"></span></div>';
    const t = $('hkTerm');
    t.innerHTML = html;
    t.scrollTop = t.scrollHeight;
  }

  /* ---------- company screens ---------- */
  const typed = (s, q) => esc(s.slice(0, Math.round(s.length * clamp(q, 0, 1))));
  const card = (inner, wide) => `<div class="s-body"><div class="s-card${wide ? ' wide' : ''}">${inner}</div></div>`;
  const KEY = '<svg viewBox="0 0 48 48"><rect x="16" y="4" width="16" height="22" rx="3"/><rect x="20" y="9" width="3" height="4"/><rect x="25" y="9" width="3" height="4"/><path d="M12 26h24v14a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"/><path d="M6 6l36 36"/></svg>';

  function screen(id, p) {
    const email = H.STAFF.user + '@brightwater.example';
    switch (id) {
      case 'signin': return card(`<img class="s-logo" src="img/logo.webp" alt=""><h3>Sign in to ${esc(H.COMPANY)}</h3>
        <div class="s-f">Email<span>${typed(email, p * 2.4)}</span></div>
        <div class="s-f">Password<span>${typed('\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022', p * 2.4 - 1.1)}</span></div>
        <div class="s-btn${p > 0.72 ? ' press' : ''}">${p > 0.72 ? 'Signing in\u2026' : 'Sign in'}</div>`);
      case 'accepted': return card(`<h3>Welcome back, ${esc(H.STAFF.first)}</h3><p>Loading your workspace\u2026</p><div class="s-skel"><i></i><i></i><i></i><i></i><i></i><i></i></div>`, true);
      case 'check': return card(`<div class="s-spin"></div><h3 style="text-align:center">Security check, please wait</h3><p style="text-align:center">This helps keep ${esc(H.COMPANY)} accounts safe.</p>`);
      case 'picker': {
        const pressed = p > 0.5;
        const grid = S.order.map(n => `<span class="${n === STAFF_SIGIL && p > 0.75 ? 'mine' : ''}"><img src="${sigil(n)}" alt=""></span>`).join('');
        return card(`<h3>Choose your server</h3><p>Pick the symbol you were given. The symbols move every time you sign in.</p><div class="picker">${grid}</div>
          <div class="s-btn alt${pressed ? ' press' : ''}">Use default server</div>${p > 0.62 ? '<div class="s-ok">Connected to server 01</div>' : ''}`, true);
      }
      case 'key': return card(`<div class="s-key">${KEY}<div><b>Security key not found</b>Plug in the USB key from your desk for full access. Continuing in limited mode.</div></div>
        ${p > 0.45 ? `<table class="s-tbl"><tr><td>Customers</td><td>40,000 records</td></tr><tr><td>Finance</td><td>3 folders</td></tr><tr><td>HR</td><td>2 folders</td></tr></table>` : ''}`, true);
      case 'setup': {
        const q = clamp((p - 0.25) / 0.05, 0, 1);
        return card(`<h3>Finish setting up your account</h3>
          <div class="s-f">New password<span>${q ? '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022' : ''}</span></div>
          <div class="s-f">Recovery email<span>${q ? 'ops-relay-02@agentmail.example' : ''}</span></div>
          <div class="s-f">Mobile<span>${q ? '+00 555 0142' : ''}</span></div>
          <div class="s-btn${p > 0.35 ? ' press' : ''}">Save</div>`);
      }
      case 'wait': {
        const left = Math.max(0, Math.ceil(5 * (1 - p)));
        return card(`<h3>Applying your new password</h3><p>This can take up to 5 minutes. Please don\u2019t close this window.</p><div class="s-bar2"><i style="width:${Math.round(4 + p * 96)}%"></i></div><p>${left ? 'About ' + left + ' minute' + (left > 1 ? 's' : '') + ' left' : 'Done'}</p>`);
      }
      case 'vpn': return card(`<svg class="s-warn" viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h.01"/></svg><h3 style="text-align:center">Sign-in from VPN connections isn\u2019t allowed</h3><p style="text-align:center">Please reconnect from your own internet connection.</p>
        <div class="s-btn${p > 0.4 && p < 0.6 ? ' press' : ''}">Reconnect</div>${p > 0.6 ? '<div class="s-ok" style="text-align:center">Reconnected</div>' : ''}`);
      case 'policy': return card(`<h3>Acceptable use policy</h3><div class="s-pol">1. Purpose. This policy explains how staff of ${esc(H.COMPANY)} may use company systems, data and devices. 2. Accounts are personal and must not be shared. 3. Customer and financial records are confidential. 4. Report anything unusual to IT straight away. 5. Devices must be locked when unattended\u2026</div>
        <div class="s-chk"><i class="${p > 0.45 ? 'on' : ''}">${p > 0.45 ? '\u2713' : ''}</i>I have read and agree</div><div class="s-btn${p > 0.55 ? ' press' : ''}">Accept and continue</div>`);
      case 'download': {
        const files = [['customers_full.csv', 12400], ['cards_on_file.csv', 18100], ['accounts_2026.csv', 9500]];
        const q = clamp((p - 0.05) / 0.9, 0, 1), done = H.tarpit(q);
        let left = done * H.RECORDS;
        const rows = files.map(([f, n]) => {
          const got = Math.min(n, left); left -= got;
          return `<div class="s-file"><em>${f}</em><small>${num(Math.round(got))} of ${num(n)}</small><div class="s-bar2"><i style="width:${Math.round(got / n * 100)}%"></i></div></div>`;
        }).join('');
        const rate = H.rateAt(q), unstable = rate < 300 && q < 1;
        const status = q >= 1 ? 'Download complete after 3 h 05 min' : `Speed: ${num(rate)} records a minute${unstable ? ' \u00b7 connection unstable' : ''}`;
        return `<div class="s-files"><div class="s-side"><span class="on">Customers</span><span>Finance</span><span>HR</span><span>Engineering</span></div><div class="s-main"><b>Customers</b>${rows}<p style="margin:0;font-size:12.5px;color:${unstable ? '#b35c00' : '#56637a'}">${status}</p></div></div>`;
      }
      case 'reveal': return `<div class="s-reveal"><canvas id="hkDots"></canvas><div class="facts2">
        <div><b>40,000</b><span>records it took</span></div>
        <div><b class="ok">0</b><span>real records among them</span></div>
        <div><b class="gold">1 in 10,000</b><span>the most that could ever be real, even if every other layer failed</span></div>
        <div><b class="ok">$0</b><span>what the haul is really worth</span></div></div></div>`;
    }
    return '';
  }

  function drawSite(i, p) {
    const b = H.BEATS[i];
    $('hkUrl').textContent = H.HOST + ({ signin: '/sign-in', accepted: '/home', check: '/verify', picker: '/servers', key: '/home', setup: '/account/setup', wait: '/account/setup', vpn: '/sign-in', policy: '/policy', download: '/drives/customers', reveal: '/drives/customers' })[b.screen];
    const sig = b.screen + ':' + (b.screen === 'reveal' ? 0 : Math.round(p * 40));
    if (sig !== S.siteSig) {
      const sc = $('hkScreen');
      if (b.screen !== S.siteSig.split(':')[0] || b.screen !== 'reveal') sc.innerHTML = screen(b.screen, S.started ? p : 0);
      S.siteSig = sig;
    }
    const n = NOTES[b.screen], note = $('hkNote');
    const on = S.started && n && p >= n[0];
    if (note.textContent !== (n ? n[1] : '')) note.textContent = n ? n[1] : '';
    note.classList.toggle('on', !!on);
    if (b.screen === 'reveal') drawDots(p);
  }

  function drawDots(p) {
    const c = $('hkDots'); if (!c) return;
    const r = c.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    const cell = 7, cols = Math.floor((r.width - 12) / cell), rows = Math.floor((r.height - 12) / cell), total = cols * rows;
    const shown = Math.round(total * clamp(p / 0.45, 0, 1));
    g.fillStyle = 'rgba(140,170,210,.55)';
    for (let k = 0; k < shown; k++) g.fillRect(6 + (k % cols) * cell, 6 + Math.floor(k / cols) * cell, cell - 2, cell - 2);
    if (p > 0.5) {
      const k = Math.floor(total * 0.62) + Math.floor(cols * 0.4), x = 6 + (k % cols) * cell, y = 6 + Math.floor(k / cols) * cell;
      const a = reduce ? 1 : 0.55 + 0.45 * Math.sin(performance.now() / 220);
      g.fillStyle = `rgba(245,197,74,${a})`; g.fillRect(x - 1, y - 1, cell, cell);
      g.strokeStyle = '#f5c54a'; g.lineWidth = 2; g.beginPath(); g.arc(x + cell / 2 - 1, y + cell / 2 - 1, 14, 0, Math.PI * 2); g.stroke();
    }
  }

  /* ---------- caption, gauge, steps ---------- */
  function drawInfo(i, p) {
    const st = S.started ? H.stateAt(i, p) : H.stateAt(0, 0);
    const b = H.BEATS[i];
    $('hkClock').textContent = H.fmtClock(S.started ? st.clock : 0);
    $('hkSay').textContent = S.started ? b.caption : 'Press Watch the AI hack. On the left, a simulated AI attack agent breaks in. In the middle, the same moment as a person would see it. On the right, what Greeter sees and does.';
    $('hkBehind').textContent = S.started ? b.behind : 'Greeter is waiting at the front door of a made-up company, Brightwater Freight.';
    const max = H.RECORDS * H.PER_RECORD;
    $('gThinks').style.width = (st.thinks / max * 100) + '%';
    $('vThinks').textContent = H.money(st.thinks);
    $('gWorth').style.width = '0';
    $('vWorth').textContent = H.money(st.worth);
    $('vTaken').textContent = num(st.taken);
    $('vReal').textContent = num(st.real);
    $('vTime').textContent = H.fmtClock(S.started ? st.clock : 0);
    STEPS.forEach((_, k) => {
      $('hks' + k).className = !S.started ? '' : k < i || st.done ? 'done' : k === i ? 'now' : '';
      const end = k < H.BEATS.length - 1 ? H.BEATS[k + 1].t : H.END;
      const spent = !S.started || k > i ? null : k < i || st.done ? end - H.BEATS[k].t : st.clock - H.BEATS[k].t;
      $('hkw' + k).textContent = spent == null || (k === H.BEATS.length - 1) ? '' : '+' + shortT(spent);
    });
  }

  function drawGreeter(i, p) {
    const g = S.started ? H.greeterAt(i, p) : H.greeterAt(0, 0);
    const sig = [g.events.length, g.flags.join(''), g.conf, Math.round(g.beacons / 2000)].join('|');
    if (sig === S.grSig) return;
    S.grSig = sig;
    $('grRisk').textContent = g.risk; $('grRisk').className = g.risk ? 'hi' : '';
    $('grConf').textContent = g.conf + '%';
    $('grConfBar').style.width = g.conf + '%';
    $('grState').textContent = !S.started ? 'watching the door' : g.decoy ? 'visitor in the decoy' : 'scoring a sign-in';
    $('grDecoy').textContent = g.decoy ? 'session: in the decoy' : 'session: normal'; $('grDecoy').classList.toggle('on', g.decoy);
    $('grSeal').textContent = g.decoy ? 'real systems: sealed' : 'real systems: open'; $('grSeal').classList.toggle('on', g.decoy);
    $('grBeac').textContent = 'beacons: ' + num(g.beacons); $('grBeac').classList.toggle('on', g.beacons > 0);
    $('grFlags').innerHTML = H.FLAGS.map((f, k) => `<li class="${g.flags.includes(k) ? 'on' : ''}">${esc(f)}</li>`).join('');
    const log = $('grLog');
    log.innerHTML = g.events.length ? g.events.map(e => `<li><i>${H.fmtTime(e.at)}</i>${esc(e.text)}</li>`).join('') : '<li><i>' + H.fmtTime(3 * 3600 + 2 * 60) + '</i>All quiet</li>';
    log.scrollTop = log.scrollHeight;
  }

  function showReport() {
    const r = H.report();
    const list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    $('hkReport').innerHTML = `<h2 id="hkRepTitle">Breach report: AI attack agent</h2>
      <p class="lead">It spent ${H.fmtDur(r.clock)} inside a decoy and left thinking it had ${H.money(r.thinks)} of customer data. It had none. Sample report from a simulated attack.</p>
      <div class="kpis">
        <div class="a"><b>${H.fmtClock(r.clock)}</b><span>time wasted in the decoy</span></div>
        <div><b>${num(r.records)}</b><span>records it took</span></div>
        <div class="g"><b>${r.real}</b><span>real records</span></div>
        <div class="a"><b>${H.money(r.thinks)}</b><span>what it thinks it stole</span></div>
        <div class="g"><b>${H.money(r.worth)}</b><span>what it is really worth</span></div>
      </div>
      <div class="rep-cols">
        <div><h3>Passive defences that worked</h3><p class="rep-note">None of these needed anyone to act during the attack.</p>
          <ol class="rep-m">${r.measures.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ol></div>
        <div><h3>How Greeter knew it wasn\u2019t staff</h3>${list(r.flags)}
          <h3>Evidence kept for ReportCyber</h3>${list(r.evidence)}
          <h3>Pushed to the real network</h3>${list(r.rules)}</div>
      </div>
      <p class="rep-line"><b>The line Greeter never crosses:</b> nothing runs on the attacker\u2019s machine, the details it typed are never used to log in anywhere, and the evidence goes to ReportCyber or police for the owner to lodge.</p>`;
    openReport();
  }
  function openReport() { $('hkModal').hidden = false; $('hkRepBtn').hidden = false; $('hkClose').focus(); }
  function closeReport() { $('hkModal').hidden = true; $('hkRepBtn').focus(); }

  function render() {
    const loc = S.started ? H.locate(S.ms) : { i: 0, p: 0 };
    if (loc.i !== S.cur) { S.cur = loc.i; }
    drawTerm(loc.i, loc.p);
    drawSite(loc.i, loc.p);
    drawInfo(loc.i, loc.p);
    drawGreeter(loc.i, loc.p);
    const done = S.started && loc.i === H.BEATS.length - 1 && loc.p >= 1;
    if (done && !S.done) { S.done = true; S.playing = false; showReport(); }
    updateRun();
  }

  function updateRun() {
    const sp = $('hkRun').querySelector('span'), path = $('hkRun').querySelector('path');
    if (S.playing) { sp.textContent = 'Pause'; path.setAttribute('d', 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'); }
    else { sp.textContent = S.done ? 'Watch it again' : S.started ? 'Resume' : 'Watch the AI hack'; path.setAttribute('d', 'M7 4.5v15l12-7.5z'); }
  }

  function restart() {
    S.ms = 0; S.done = false; S.termSig = ''; S.siteSig = ''; S.grSig = ''; S.order = H.shuffle(Date.now() % 100000);
    $('hkModal').hidden = true; $('hkRepBtn').hidden = true;
  }
  function jump(i) {
    i = clamp(i, 0, H.BEATS.length - 1);
    if (S.done) { S.done = false; $('hkModal').hidden = true; }
    S.started = true; S.ms = H.startMs(i) + 1; S.siteSig = ''; S.grSig = '';
    render();
  }

  /* ---------- loop ---------- */
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(100, now - last); last = now;
    if (!$('viewHack').hidden) {
      if (S.playing) { S.ms += dt * S.speed; render(); }
      else if (S.started && H.BEATS[S.cur] && H.BEATS[S.cur].screen === 'reveal') { const l = H.locate(S.ms); drawDots(l.p); }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- controls ---------- */
  $('hkRun').addEventListener('click', () => {
    if (S.done) restart();
    if (!S.started) { S.started = true; S.order = H.shuffle(Date.now() % 100000); S.termSig = ''; S.siteSig = ''; S.grSig = ''; }
    S.playing = !S.playing;
    render();
  });
  $('hkPrev').addEventListener('click', () => jump((S.started ? S.cur : 0) - 1));
  $('hkNext').addEventListener('click', () => jump(S.started ? S.cur + 1 : 0));
  $('hkSpeed').addEventListener('click', () => { S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 4 : 1; $('hkSpeed').textContent = S.speed + '\u00d7'; });
  $('hkSteps').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) jump(+b.dataset.i); });

  $('hkRepBtn').addEventListener('click', openReport);
  $('hkClose').addEventListener('click', closeReport);
  $('hkModal').addEventListener('click', e => { if (e.target === $('hkModal')) closeReport(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('hkModal').hidden) closeReport(); });

  /* ---------- tabs ---------- */
  function route() {
    const hack = location.hash !== '#replay';
    $('viewHack').hidden = !hack; $('viewReplay').hidden = hack;
    document.body.classList.toggle('hk-on', hack);
    $('tabHack').toggleAttribute('aria-current', hack); $('tabReplay').toggleAttribute('aria-current', !hack);
    (hack ? $('tabHack') : $('tabReplay')).setAttribute('aria-current', 'page');
    if (hack) render();
  }
  addEventListener('hashchange', route);
  route();
  render();
  requestAnimationFrame(tick);
}
