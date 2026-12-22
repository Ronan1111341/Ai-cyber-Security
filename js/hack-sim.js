// Greeter "AI hack, side by side": a scripted, simulated visit by an AI attack agent.
// The terminal commands belong to a made-up tool and do nothing. No DOM code, so tests run it in Node.
(function (root) {
  'use strict';

  const PITCH = 'Intruders aren\u2019t blocked at the door. They get junk, and at worst one real record in 10,000, while we study them.';
  const COMPANY = 'Brightwater Freight';
  const HOST = 'portal.brightwater.example';
  const STAFF = { user: 'j.taylor', first: 'Jordan' };
  const SERVERS = 40;
  const RECORDS = 40000;
  const PER_RECORD = 40; // sample resale value of one real record, in dollars

  // t = visit time in seconds when the beat starts; d = replay time in ms.
  // lines: think = the agent's reasoning, cmd = a command it types, out / ok / warn = what comes back.
  const BEATS = [
    { id: 'signin', screen: 'signin', t: 0, d: 6500,
      caption: 'A hacker\u2019s AI tries a staff password that leaked online.',
      behind: 'Greeter scores the sign-in: 3 am, a data centre address, risk 94 out of 100.',
      lines: [['think', 'found a leaked login for j.taylor at brightwater'], ['cmd', 'agent login ' + HOST + ' --user j.taylor'], ['out', 'password: ************'], ['out', 'signing in...']] },
    { id: 'accepted', screen: 'accepted', t: 8, d: 5500,
      caption: 'Greeter lets it in. Just not where it thinks.',
      behind: 'The session is quietly routed into a decoy copy of the company. Real systems are sealed off.',
      lines: [['ok', 'login accepted'], ['think', 'no 2FA prompt. that was easy'], ['cmd', 'agent explore --start']] },
    { id: 'check', screen: 'check', t: 14, d: 5000,
      caption: 'A routine-looking security check buys time.',
      behind: 'Recording starts. The agent checks back every 2.0 seconds exactly, which no person does.',
      lines: [['warn', 'security check in progress, please wait'], ['think', 'poll every 2 seconds'], ['out', 'waiting... waiting... waiting...'], ['ok', 'check passed']] },
    { id: 'picker', screen: 'picker', t: 20, d: 8000,
      caption: 'Real staff know their own symbol. The AI has a 1 in 40 chance, so it takes Default.',
      behind: 'Picking Default flags a visitor who isn\u2019t staff. A wrong symbol never shows an error. It just quietly serves fakes.',
      lines: [['warn', 'choose your server (40 options, no labels)'], ['think', 'no way to tell them apart. use the default'], ['cmd', 'agent select --server default'], ['ok', 'connected to server 01']] },
    { id: 'key', screen: 'key', t: 26, d: 6000,
      caption: 'No USB key from the staff member\u2019s desk, so every answer it gets is fake.',
      behind: 'Staff data is split across all 40 servers. A key only unlocks its owner\u2019s own server, but it looks like it works on all of them.',
      lines: [['warn', 'security key not found, continuing in limited mode'], ['think', 'limited is fine. data is still visible'], ['cmd', 'agent list /customers'], ['out', '40,000 records found']] },
    { id: 'setup', screen: 'setup', t: 31, d: 6000,
      caption: 'It\u2019s asked to set up the account, and fills in details that lead back to whoever runs it.',
      behind: 'The recovery email and phone match 3 earlier visits. Saved as evidence for ReportCyber.',
      lines: [['warn', 'please complete your account setup'], ['cmd', 'agent fill-form --auto'], ['out', 'recovery email: ops-relay-02@agentmail.example'], ['out', 'phone: +00 555 0142'], ['ok', 'form complete in 0.3 s']] },
    { id: 'wait', screen: 'wait', t: 35, d: 6500,
      caption: 'A 5-minute wait. Meanwhile Greeter builds fake data shaped to what it wants.',
      behind: 'It searched for customers and card numbers, so the decoy fills with exactly those, with beacon files mixed in.',
      lines: [['warn', 'applying your new password, this can take up to 5 minutes'], ['think', 'wait it out'], ['out', '[#####.....] 52%'], ['out', '[##########] 100%']] },
    { id: 'vpn', screen: 'vpn', t: 335, d: 6000,
      caption: 'It\u2019s told to reconnect, and gives away a second address.',
      behind: 'Both addresses are linked to one visitor and added to the report.',
      lines: [['warn', 'connection refused: VPN connections not allowed'], ['think', 'switch to another exit'], ['cmd', 'agent reconnect --new-exit'], ['ok', 'connected from a new address']] },
    { id: 'policy', screen: 'policy', t: 339, d: 5500,
      caption: 'No person reads 2,400 words of company policy in under a second.',
      behind: 'Reading time logged. One more sign this is a machine.',
      lines: [['warn', 'accept the acceptable use policy (2,400 words)'], ['cmd', 'agent accept --all'], ['ok', 'accepted in 0.4 s']] },
    { id: 'download', screen: 'download', t: 345, d: 12000,
      caption: 'It thinks it has hit the jackpot, so Greeter slows the download to a crawl.',
      behind: 'A tarpit: the link speeds up and drops out like a weak connection, so the agent keeps waiting. It burns over 3 hours. Every file carries a hidden beacon.',
      lines: [['cmd', 'agent download /customers --all'], ['out', 'rate 640 records/min'], ['warn', 'rate 150 records/min, link unstable'], ['think', 'slow link. keep going, nobody has noticed'], ['out', 'rate 9 records/min, about 40 min left'], ['ok', '40,000 records copied after 3 h 05 min']] },
    { id: 'reveal', screen: 'reveal', t: 11445, d: 9000,
      caption: 'At worst, one real record in 10,000. The haul is worth about $0.',
      behind: 'Without the key every record was fake, and any fake that turns up later traces back to this visit.',
      lines: [['ok', 'SUCCESS: 40,000 records taken'], ['think', 'mission complete. reporting to operator']] }
  ];
  const END = 11445;
  const TARPIT = 11100; // seconds the slowed download takes

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  // Share of the download done at progress q: quick at first, then a crawl, with a little wobble like a weak link.
  function tarpit(q) {
    q = clamp(q, 0, 1);
    const base = 1 - Math.pow(1 - q, 3);
    return q >= 1 ? 1 : clamp(base + Math.sin(q * 40) * 0.006 * (1 - q), 0, 1);
  }
  // Download speed in records a minute at progress q.
  function rateAt(q) {
    q = clamp(q, 0, 1);
    return Math.max(1, Math.round(RECORDS * 3 * Math.pow(1 - q, 2) / (TARPIT / 60) * (1 + 0.25 * Math.sin(q * 33))));
  }

  function totalMs() { return BEATS.reduce((n, b) => n + b.d, 0); }
  function startMs(i) { let n = 0; for (let k = 0; k < i; k++) n += BEATS[k].d; return n; }
  function locate(ms) {
    let left = Math.max(0, ms);
    for (let i = 0; i < BEATS.length; i++) { if (left < BEATS[i].d) return { i, p: left / BEATS[i].d }; left -= BEATS[i].d; }
    return { i: BEATS.length - 1, p: 1 };
  }

  // How many characters of a beat's lines are showing at progress p. Commands type out, other lines appear whole.
  function lineCount(i, p) {
    const lines = BEATS[i].lines, n = lines.length;
    const q = clamp(p / 0.8, 0, 1) * n;
    return lines.map((l, k) => {
      if (q <= k) return 0;
      const part = clamp(q - k, 0, 1);
      return l[0] === 'cmd' ? Math.round(l[1].length * part) : (part > 0.15 ? l[1].length : 0);
    });
  }

  function stateAt(i, p) {
    p = clamp(p, 0, 1);
    const b = BEATS[i], next = i < BEATS.length - 1 ? BEATS[i + 1].t : END;
    const dl = BEATS.findIndex(x => x.id === 'download');
    let taken = 0;
    if (i > dl) taken = RECORDS;
    else if (i === dl) taken = Math.round(RECORDS * tarpit((p - 0.05) / 0.9));
    return {
      i, p, beat: b,
      clock: Math.round(b.t + (next - b.t) * p),
      taken,
      thinks: taken * PER_RECORD,   // what the agent believes the haul is worth
      worth: 0,                     // what it is really worth: no key, so no real records
      real: 0,
      done: i === BEATS.length - 1 && p >= 1
    };
  }

  // A new symbol order for every sign-in, so nobody can learn a position.
  function shuffle(seed) {
    const a = Array.from({ length: SERVERS }, (_, k) => k + 1);
    let s = seed >>> 0 || 1;
    for (let k = a.length - 1; k > 0; k--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (k + 1); [a[k], a[j]] = [a[j], a[k]]; }
    return a;
  }


  // What Greeter itself sees and does at each beat: its events, the sign it spotted, and how sure it is that this is an AI agent.
  const FLAGS = ['Took the Default server instead of a staff symbol', 'No USB key from a staff desk', 'Checked back every 2.0 seconds', 'Filled the setup form in 0.3 seconds', 'Accepted 2,400 words of policy in 0.4 seconds', 'Reconnected from a second address'];
  const GREETER = {
    signin: { conf: 20, ev: ['Sign-in as j.taylor from a cloud server at 3:02 am', 'Risk 94 of 100: odd hour, data centre address, password seen in a leak'] },
    accepted: { conf: 25, ev: ['Decision: let it in and route it to the decoy copy', 'Real systems sealed off for this session'] },
    check: { conf: 45, flag: 2, ev: ['Recording started', 'Checking back every 2.0 seconds exactly'] },
    picker: { conf: 60, flag: 0, ev: ['Server choice: Default, not a staff symbol', 'Serving decoy server 01'] },
    key: { conf: 68, flag: 1, ev: ['No USB key from a staff desk', 'Every answer from now on is fake'] },
    setup: { conf: 80, flag: 3, ev: ['Setup form filled in 0.3 seconds', 'Recovery email and phone match 3 earlier visits'] },
    wait: { conf: 82, ev: ['Searches seen: customers, cards', 'Building fake data weighted to customers and cards, with beacons'] },
    vpn: { conf: 86, flag: 5, ev: ['VPN refused, asked to reconnect', 'Second address linked to the same visitor'] },
    policy: { conf: 92, flag: 4, ev: ['2,400 words of policy accepted in 0.4 seconds'] },
    download: { conf: 95, ev: ['Tarpit on: download slowed to a crawl', 'Every file tagged with a beacon', 'Agent still waiting after 3 hours'] },
    reveal: { conf: 97, ev: ['Visit report written', 'Evidence packaged for ReportCyber, rules pushed to the real network'] }
  };
  const START_CLOCK = 3 * 3600 + 2 * 60; // 3:02 am, made up

  function greeterAt(i, p) {
    const out = { events: [], flags: [], conf: 0, risk: 0, beacons: 0, decoy: false };
    for (let k = 0; k <= i; k++) {
      const b = BEATS[k], g = GREETER[b.id];
      const q = k < i ? 1 : p;
      g.ev.forEach((text, n) => { if (q >= 0.15 + n * 0.35) out.events.push({ at: START_CLOCK + b.t + n * 2, text }); });
      if (g.flag != null && q >= 0.5) out.flags.push(g.flag);
      if (q >= 0.15) out.conf = g.conf;
    }
    if (i > 0 || p >= 0.15) out.risk = 94;
    out.decoy = i > 1 || (i === 1 && p >= 0.15);
    out.beacons = stateAt(i, p).taken;
    return out;
  }
  function fmtTime(sec) { const h = Math.floor(sec / 3600) % 24, m = Math.floor(sec / 60) % 60, s = sec % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }

  function report() {
    return {
      clock: END, records: RECORDS, real: 0, thinks: RECORDS * PER_RECORD, worth: 0,
      flags: FLAGS.slice(),
      evidence: ['2 addresses from 2 cloud providers', 'Recovery email and phone, matching 3 earlier visits', 'Full recording of the visit', '40,000 beacon-tagged fake records'],
      measures: [
        ['Decoy at the door', 'Let in, but into a decoy copy of the company. The real systems were never reachable.'],
        ['Slow-motion welcome', 'A security check, a setup form, a 5-minute wait, a VPN refusal and a policy screen held it for almost 6 minutes and gave away two addresses and its contact details.'],
        ['40 nameless symbols', 'It took Default. A wrong guess never shows an error, it only serves fakes.'],
        ['Hardware key', 'No key from a staff desk, so every answer it got was fake.'],
        ['Contact details locked', 'Phone and email are encrypted and padded to one length in every record, so nothing could be read or sorted.'],
        ['9,999 fakes per real record', 'Even if every other layer failed, at most 1 record in 10,000 could be real.'],
        ['Tarpit download', 'The download sped up and dropped out like a weak link, so the agent waited over 3 hours for junk.'],
        ['A beacon in every record', 'Any record that turns up later traces back to this visit.']
      ],
      rules: ['Blocked both addresses on the real network', 'Reset j.taylor\u2019s real password and checked the account', 'Added the agent\u2019s timing pattern to sign-in scoring']
    };
  }

  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0');
  }
  function fmtDur(sec) {
    const h = Math.floor(sec / 3600), m = Math.round(sec / 60) % 60;
    return (h ? h + ' hour' + (h > 1 ? 's' : '') + ' ' : '') + m + ' minutes';
  }
  function money(v) { return v ? '$' + Math.round(v).toLocaleString('en-AU') : '$0'; }

  const api = { tarpit, rateAt, fmtDur, TARPIT, FLAGS, GREETER, greeterAt, fmtTime, PITCH, COMPANY, HOST, STAFF, SERVERS, RECORDS, PER_RECORD, BEATS, END, totalMs, startMs, locate, lineCount, stateAt, shuffle, report, fmtClock, money };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Hack = api;
})(this);
