// Greeter visit model: scripted, simulated intrusions. No DOM code, so tests run it in Node.
// Everything here is made up: the company, the intruders, the addresses and the data.
(function (root) {
  'use strict';

  const COMPANY = 'Brightwater Freight';

  // Timeline steps, in order. Each intruder type fills in its own details.
  const STEPS = [
    { id: 'login', label: 'login', screen: 'login' },
    { id: 'check', label: 'security check', screen: 'check' },
    { id: 'account', label: 'new password', screen: 'account' },
    { id: 'build', label: '5-minute build', screen: 'build' },
    { id: 'vpn', label: 'VPN rejected', screen: 'vpn' },
    { id: 'reconnect', label: 'reconnected', screen: 'reconnect' },
    { id: 'policy', label: 'policy signed', screen: 'policy' },
    { id: 'tfa', label: '2FA checks', screen: 'tfa' },
    { id: 'files', label: 'files opened', screen: 'files' }
  ];

  const PROFILE_ROWS = [
    ['goal', 'likely goal'],
    ['skill', 'skill level'],
    ['tools', 'tools seen'],
    ['conns', 'connection history'],
    ['details', 'details they entered'],
    ['group', 'known pattern']
  ];

  // t = visit time in seconds when the step starts; d = replay time in ms.
  const SCENARIOS = {
    human: {
      name: 'Human attacker',
      blurb: 'A person with a stolen staff password, working by hand at 2 am.',
      end: 1320, risk: 87, typing: 0.85,
      user: 'j.taylor',
      form: { password: '••••••••••', email: 'quietpine77@mail.example', phone: '04xx xxx 219', tfa: 'Authenticator app linked' },
      target: 'Finance',
      folders: [
        ['Finance', 'Payroll_Nov_2026.xlsx', 0.9],
        ['Finance', 'Supplier_bank_details.xlsx', 0.7],
        ['Finance', 'Invoices_Q3_2026.pdf', 0.5],
        ['HR', 'Staff_contacts.csv', 0.3]
      ],
      calls: [
        [0.55, 'Payroll_Nov_2026.xlsx opened outside the network, location logged'],
        [0.9, 'Supplier_bank_details.xlsx opened on a second device, location logged']
      ],
      steps: {
        login: { d: 4200, t: 0, conf: 12, pos: 'door',
          note: 'Staff sign-in from an unusual location at 2:14 am. Risk score 87, over the line, so Greeter lets it in and routes it to the twin.',
          profile: { conns: '1 address, overseas hosting range' } },
        check: { d: 3600, t: 40, conf: 22, pos: 'twin',
          note: 'Routine-looking security check. Greeter starts full recording and the analysis models.',
          profile: { skill: 'Types by hand, pauses between steps' } },
        account: { d: 5200, t: 110, conf: 36, pos: 'twin',
          note: 'Asked to set a new password, recovery email, phone and 2FA app. Fills them in slowly.',
          profile: { details: 'New recovery email (2 days old), prepaid phone number' } },
        build: { d: 5200, t: 190, conf: 49, pos: 'twin',
          note: 'Password "being applied". Greeter reads their searches for payroll and bank details and builds a honeypot weighted to finance, with beacon files mixed in.',
          profile: { goal: 'Payroll and supplier bank details' } },
        vpn: { d: 3600, t: 490, conf: 53, pos: 'outside',
          note: 'Sign-in refused from a VPN. Asked to reconnect from their own connection.',
          profile: {} },
        reconnect: { d: 3800, t: 560, conf: 63, pos: 'twin2',
          note: 'Back in from a home broadband address. Both addresses are now linked to one visitor.',
          profile: { conns: '2 addresses linked: VPN exit, then home broadband' } },
        policy: { d: 3800, t: 640, conf: 68, pos: 'twin2',
          note: 'Company policy to approve. Scrolled to the end in 6 seconds and ticked agree.',
          profile: { skill: 'Intermediate, works by hand, skims' } },
        tfa: { d: 3800, t: 700, conf: 74, pos: 'twin2',
          note: 'Two more 2FA prompts through the app they linked. Device and timing recorded.',
          profile: { tools: 'Remote desktop client, web browser, a cloud sync tool' } },
        files: { d: 7600, t: 760, conf: 81, pos: 'deep', rec: 248, bea: 4,
          note: 'Opens the Finance share. Fake payroll and invoices trickle out at a throttled rate, every file tagged.',
          profile: { group: 'No match yet, saved for next time' } }
      },
      report: {
        rules: ['Blocked both addresses on the real network', 'Reset j.taylor\u2019s real password and turned on a hardware key', 'Flagged the prepaid number and recovery email as linked to this visitor']
      }
    },
    ai: {
      name: 'Automated AI agent',
      blurb: 'An AI agent sweeping for logins, working at machine speed at 3 am.',
      end: 520, risk: 94, typing: 0.12,
      user: 'svc-backup',
      form: { password: '••••••••••••••••', email: 'ops-relay-02@agentmail.example', phone: '+00 555 0142', tfa: 'Authenticator app linked' },
      target: 'Customers',
      folders: [
        ['Customers', 'Customer_list_full.csv', 1],
        ['Engineering', 'Tracking_app_source.zip', 0.95],
        ['Engineering', 'API_keys_staging.txt', 0.85],
        ['Finance', 'Invoices_Q3_2026.pdf', 0.75],
        ['HR', 'Staff_contacts.csv', 0.6]
      ],
      calls: [
        [0.4, 'API_keys_staging.txt read by a script on a cloud server, location logged'],
        [0.7, 'Customer_list_full.csv opened by a second host, location logged'],
        [0.95, 'Tracking_app_source.zip unpacked outside the network, location logged']
      ],
      steps: {
        login: { d: 3600, t: 0, conf: 15, pos: 'door',
          note: 'Service account sign-in at 3:02 am after 40 tries in 10 seconds. Risk score 94. Let in and routed to the twin.',
          profile: { conns: '1 address, cloud server' } },
        check: { d: 2800, t: 8, conf: 30, pos: 'twin',
          note: 'Security check. The visitor waits exactly 2.0 seconds, then polls again. Machine timing.',
          profile: { skill: 'Automated agent, machine-regular timing' } },
        account: { d: 3400, t: 14, conf: 55, pos: 'twin',
          note: 'Fills every field in 0.3 seconds, including a recovery email and phone that look like its operator\u2019s own setup.',
          profile: { details: 'Recovery email and phone reused from 3 earlier visits' } },
        build: { d: 4400, t: 20, conf: 64, pos: 'twin',
          note: 'Lists every share and searches for customers, keys and source code. Greeter weights the honeypot to the customer list and code.',
          profile: { goal: 'Customer list, API keys and source code' } },
        vpn: { d: 2800, t: 320, conf: 66, pos: 'outside',
          note: 'Sign-in refused from data centre addresses. Asked to reconnect.',
          profile: {} },
        reconnect: { d: 2800, t: 324, conf: 74, pos: 'twin2',
          note: 'Back 4 seconds later from a different cloud provider. Addresses linked.',
          profile: { conns: '3 addresses, cloud providers rotated in seconds' } },
        policy: { d: 2800, t: 330, conf: 78, pos: 'twin2',
          note: 'Reads 2,400 words of policy in 0.4 seconds and approves.',
          profile: { skill: 'Automated agent, completes any form in front of it' } },
        tfa: { d: 2800, t: 334, conf: 84, pos: 'twin2',
          note: 'Answers each 2FA prompt through the linked app automatically.',
          profile: { tools: 'Scripted web client, an AI browsing agent, bulk downloader' } },
        files: { d: 7400, t: 340, conf: 92, pos: 'deep', rec: 1460, bea: 8,
          note: 'Pulls every file A to Z. Throttled to a believable rate so it keeps going, every file tagged.',
          profile: { group: 'Matches 2 earlier visits by the same setup' } }
      },
      report: {
        rules: ['Blocked the 3 cloud address ranges on the real network', 'Disabled the real svc-backup account and rotated its key', 'Added the agent\u2019s form-filling pattern to the sign-in scoring']
      }
    }
  };

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, p) => a + (b - a) * p;

  function step(key, i) {
    const s = SCENARIOS[key];
    return Object.assign({ index: i }, STEPS[i], s.steps[STEPS[i].id]);
  }

  function totalReplayMs(key) {
    return STEPS.reduce((n, st) => n + SCENARIOS[key].steps[st.id].d, 0);
  }

  // Where the replay is after `ms` of play: step index and progress in that step.
  function locate(key, ms) {
    let left = Math.max(0, ms);
    for (let i = 0; i < STEPS.length; i++) {
      const d = SCENARIOS[key].steps[STEPS[i].id].d;
      if (left < d) return { i, p: left / d };
      left -= d;
    }
    return { i: STEPS.length - 1, p: 1 };
  }

  function startMs(key, i) {
    let n = 0;
    for (let k = 0; k < i; k++) n += SCENARIOS[key].steps[STEPS[k].id].d;
    return n;
  }

  // Full dashboard state for step i at progress p (0..1). i = -1 is before the visit.
  function stateAt(key, i, p) {
    const s = SCENARIOS[key];
    p = clamp(p || 0, 0, 1);
    const st = { key, i, p, done: false, clock: 0, conf: 0, rec: 0, bea: 0, pos: 'outside', screen: null, profile: {}, calls: [], note: '', risk: null };
    PROFILE_ROWS.forEach(([k]) => { st.profile[k] = { v: '', fresh: false }; });
    if (i < 0) return st;
    i = Math.min(i, STEPS.length - 1);
    const cur = step(key, i);
    const prev = i > 0 ? step(key, i - 1) : null;
    const nextT = i < STEPS.length - 1 ? step(key, i + 1).t : s.end;
    st.clock = Math.round(lerp(cur.t, nextT, p));
    st.conf = Math.round(lerp(prev ? prev.conf : 0, cur.conf, clamp(p * 2, 0, 1)));
    st.pos = cur.pos;
    st.screen = cur.screen;
    st.note = cur.note;
    st.risk = s.risk;
    // Profile: every earlier step's findings, then this step's from a third of the way in.
    for (let k = 0; k <= i; k++) {
      const sk = step(key, k);
      if (k === i && p < 0.33) break;
      Object.keys(sk.profile).forEach(f => { st.profile[f] = { v: sk.profile[f], fresh: k === i }; });
    }
    if (cur.id === 'files') {
      const q = clamp((p - 0.08) / 0.92, 0, 1);
      st.rec = Math.round(cur.rec * q);
      st.bea = Math.round(cur.bea * q);
      st.calls = s.calls.filter(c => p >= c[0]).map(c => c[1]);
    }
    st.done = i === STEPS.length - 1 && p >= 1;
    return st;
  }

  // Visit report once the replay is over.
  function report(key) {
    const s = SCENARIOS[key];
    const last = s.steps.files;
    return {
      minutes: Math.round(s.end / 60),
      clock: fmtClock(s.end),
      realData: 0,
      records: last.rec,
      beacons: last.bea,
      calls: s.calls.length,
      conf: last.conf,
      rules: s.report.rules.slice()
    };
  }

  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  const api = { COMPANY, STEPS, PROFILE_ROWS, SCENARIOS, step, totalReplayMs, locate, startMs, stateAt, report, fmtClock };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Greeter = api;
})(this);
