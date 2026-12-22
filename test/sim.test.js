// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/sim.js');

test('both intruder types cover every timeline step', () => {
  for (const k of Object.keys(G.SCENARIOS)) {
    for (const s of G.STEPS) assert.ok(G.SCENARIOS[k].steps[s.id], `${k} missing ${s.id}`);
  }
});

test('visit time only moves forward', () => {
  for (const k of Object.keys(G.SCENARIOS)) {
    let t = -1;
    for (let i = 0; i < G.STEPS.length; i++) { const s = G.step(k, i); assert.ok(s.t > t, `${k} step ${i}`); t = s.t; }
    assert.ok(G.SCENARIOS[k].end > t);
  }
});

test('idle state shows nothing taken', () => {
  const s = G.stateAt('human', -1, 0);
  assert.strictEqual(s.rec, 0);
  assert.strictEqual(s.conf, 0);
  assert.strictEqual(s.pos, 'outside');
});

test('records only leave during the file step and end at the scripted total', () => {
  assert.strictEqual(G.stateAt('human', 7, 1).rec, 0);
  const end = G.stateAt('human', 8, 1);
  assert.strictEqual(end.rec, 248);
  assert.strictEqual(end.bea, 4);
  assert.ok(end.done);
  assert.strictEqual(G.stateAt('ai', 8, 1).rec, 1460);
});

test('profile fills in step by step and keeps earlier findings', () => {
  const early = G.stateAt('human', 1, 0.1);
  assert.strictEqual(early.profile.conns.v, '1 address, overseas hosting range');
  assert.strictEqual(early.profile.skill.v, '');
  const late = G.stateAt('human', 5, 0.5);
  assert.match(late.profile.conns.v, /2 addresses/);
  assert.ok(late.profile.goal.v);
});

test('locate and startMs agree', () => {
  for (const k of Object.keys(G.SCENARIOS)) {
    for (let i = 0; i < G.STEPS.length; i++) assert.deepStrictEqual(G.locate(k, G.startMs(k, i)), { i, p: 0 });
    assert.deepStrictEqual(G.locate(k, G.totalReplayMs(k) + 10), { i: G.STEPS.length - 1, p: 1 });
  }
});

test('the AI agent is faster than the human but no real data is ever reached', () => {
  assert.ok(G.SCENARIOS.ai.end < G.SCENARIOS.human.end);
  assert.strictEqual(G.report('ai').realData, 0);
  assert.strictEqual(G.report('human').realData, 0);
  assert.strictEqual(G.fmtClock(1320), '22:00');
});
