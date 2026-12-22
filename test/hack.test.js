// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/hack-sim.js');

test('eleven beats, each with a caption, a behind-the-scenes line and terminal lines', () => {
  assert.strictEqual(H.BEATS.length, 11);
  for (const b of H.BEATS) { assert.ok(b.caption && b.behind && b.lines.length, b.id); }
});

test('visit time only moves forward', () => {
  let t = -1;
  for (const b of H.BEATS) { assert.ok(b.t > t || (t === -1 && b.t === 0), b.id); t = b.t; }
  assert.ok(H.END >= t);
});

test('nothing is taken before the download and the haul is never worth anything real', () => {
  const dl = H.BEATS.findIndex(b => b.id === 'download');
  assert.strictEqual(H.stateAt(dl - 1, 1).taken, 0);
  const end = H.stateAt(H.BEATS.length - 1, 1);
  assert.strictEqual(end.taken, 40000);
  assert.strictEqual(end.thinks, 1600000);
  assert.strictEqual(end.worth, 0);
  assert.strictEqual(end.real, 0);
  assert.ok(end.done);
});

test('commands type out character by character', () => {
  const i = H.BEATS.findIndex(b => b.id === 'picker');
  const c = H.lineCount(i, 0.55);
  const cmd = H.BEATS[i].lines.findIndex(l => l[0] === 'cmd');
  assert.ok(c[cmd] > 0 && c[cmd] < H.BEATS[i].lines[cmd][1].length);
  assert.deepStrictEqual(H.lineCount(i, 1), H.BEATS[i].lines.map(l => l[1].length));
});

test('the symbol grid is shuffled but always holds all 40 symbols', () => {
  const a = H.shuffle(1), b = H.shuffle(2);
  assert.notDeepStrictEqual(a, b);
  assert.deepStrictEqual([...a].sort((x, y) => x - y), Array.from({ length: 40 }, (_, k) => k + 1));
});

test('locate and startMs agree', () => {
  for (let i = 0; i < H.BEATS.length; i++) assert.deepStrictEqual(H.locate(H.startMs(i)), { i, p: 0 });
  assert.deepStrictEqual(H.locate(H.totalMs() + 5), { i: 10, p: 1 });
});

test('the terminal never shows real attack tools', () => {
  const text = H.BEATS.flatMap(b => b.lines.map(l => l[1])).join(' ').toLowerCase();
  for (const w of ['nmap', 'hydra', 'metasploit', 'sqlmap', 'mimikatz', 'curl ', 'ssh ']) assert.ok(!text.includes(w), w);
});

test('Greeter\u2019s screen fills in step by step and ends sure it is an AI agent', () => {
  const H2 = require('../js/hack-sim.js');
  for (const b of H2.BEATS) assert.ok(H2.GREETER[b.id], b.id);
  assert.strictEqual(H2.greeterAt(0, 0).events.length, 0);
  const end = H2.greeterAt(H2.BEATS.length - 1, 1);
  assert.strictEqual(end.flags.length, 6);
  assert.strictEqual(end.conf, 97);
  assert.strictEqual(end.beacons, 40000);
  assert.ok(end.decoy);
  assert.strictEqual(H2.fmtTime(3 * 3600 + 2 * 60 + 5), '3:02:05');
});

test('the tarpit drags the download out for hours and slows as it goes', () => {
  assert.ok(H.END - H.BEATS.find(b => b.id === 'download').t > 3 * 3600);
  assert.ok(H.tarpit(0.5) > 0.5, 'quick at first');
  assert.ok(H.rateAt(0.9) < H.rateAt(0.1) / 10, 'then a crawl');
  assert.strictEqual(H.tarpit(1), 1);
  assert.strictEqual(H.fmtClock(11445), '3:10:45');
  assert.strictEqual(H.fmtDur(11445), '3 hours 11 minutes');
});
