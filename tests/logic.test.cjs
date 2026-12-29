'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const logic = require('../logic.js');
const { analyze, prove, coverage, counts } = logic;

const sample = { name: '试题', n: 3, clues: [['AB', 1], ['ABC', 1]], tip: '' };

test('browser script and CommonJS expose the same API', () => {
  const browser = {};
  vm.runInNewContext(readFileSync(require.resolve('../logic.js'), 'utf8'), browser);
  assert.deepEqual(Object.keys(browser.LampLogic), Object.keys(logic));
  assert.deepEqual(Array.from(browser.LampLogic.analyze(sample).answers), [-1, -1, 0]);
});

test('subtracting two records fixes C while A and B can swap', () => {
  assert.deepEqual(analyze(sample), {
    solutions: [1, 2], answers: [-1, -1, 0], certs: [[], [], [0, 1]], witnesses: [1, 2],
  });
  assert.deepEqual(counts(sample, 5), [1, 2]);
  assert.deepEqual(prove(sample, 2, 0, [0, 1]), { ok: true, counter: null });
  assert.deepEqual(prove(sample, 2, 0, [1]), { ok: false, counter: 4 });
  assert.deepEqual(prove(sample, 0, 1, []), { ok: false, counter: 0 });
  assert.equal(coverage(sample, []), 0);
  assert.equal(coverage(sample, [1, 1]), 0);
  assert.equal(coverage(sample, [2, 1]), 3);
});

test('a unique solution requires no comparison, a free board needs two', () => {
  const fixed = { n: 4, clues: [['AD', 2], ['BC', 0], ['ABCD', 2]] };
  assert.deepEqual(analyze(fixed), {
    solutions: [9], answers: [1, 0, 0, 1], certs: [[0], [1], [1], [0]], witnesses: [],
  });
  const free = { n: 8, clues: [] };
  const result = analyze(free);
  assert.equal(result.solutions.length, 256);
  assert.equal(result.witnesses.length, 2);
  assert.equal(coverage(free, result.witnesses), 255);
});

test('eight singleton lights need all eight scenes, even though each window needs only two', () => {
  const level = { n: 8, clues: [['ABCDEFGH', 1]] };
  const { witnesses } = analyze(level);
  assert.equal(witnesses.length, 8);
  assert.equal(coverage(level, witnesses), 255);
  assert.equal(coverage(level, [128, 1, 4]), 133);
});

test('unsatisfiable records and invalid inputs fail explicitly', () => {
  const impossible = { n: 3, clues: [['AB', 0], ['BC', 2]] };
  assert.throws(() => analyze(impossible), /无解/);
  assert.throws(() => prove(impossible, 0, 0, [0, 1]), /无解/);
  for (const scenes of [[1, 5], [0], [-1], [8], [1.5], ['1'], null]) {
    assert.throws(() => coverage(sample, scenes));
  }
  assert.throws(() => counts(sample, 8));
  assert.throws(() => analyze({ n: 3, clues: [['AD', 1]] }));
  assert.throws(() => analyze({ n: 3, clues: [['AA', 1]] }));
  assert.throws(() => prove(sample, 1, -1, []));
  assert.throws(() => prove(sample, 1, 1, [2]));
  assert.throws(() => prove(sample, -1, 1, [0]));
});

// Independent oracle: list combinations of records and scenes directly.
function subsets(items) {
  let sets = [[]];
  for (const item of items) sets = sets.concat(sets.map(set => [...set, item]));
  return sets.sort((a, b) => a.length - b.length);
}

// Only inspect combinations smaller than the supplied solution. An open
// eight-window board has 256 layouts, so materializing its power set is unsafe.
function hasSmallerSet(items, limit, satisfies, start = 0, picked = []) {
  if (picked.length >= limit) return false;
  if (satisfies(picked)) return true;
  for (let j = start; j < items.length; j++) {
    if (hasSmallerSet(items, limit, satisfies, j + 1, [...picked, items[j]])) return true;
  }
  return false;
}
const bit = (mask, index) => Math.floor(mask / 2 ** index) % 2;
const lit = (mask, letters) => [...letters].reduce((sum, ch) =>
  sum + bit(mask, 'ABCDEFGH'.indexOf(ch)), 0);

function checkOptimal(level) {
  const { n, clues } = level;
  const all = Array.from({ length: 2 ** n }, (_, i) => i);
  const ids = clues.map((_, i) => i);
  const satisfies = (mask, chosen) => chosen.every(i => lit(mask, clues[i][0]) === clues[i][1]);
  const legal = all.filter(mask => satisfies(mask, ids));
  if (!legal.length) {
    assert.throws(() => analyze(level), /无解/);
    return;
  }
  const { solutions, answers, certs, witnesses } = analyze(level);
  assert.deepEqual(solutions, legal);
  const unknown = [];
  const varies = (scenes, i) => new Set(scenes.map(mask => bit(mask, i))).size === 2;
  for (let i = 0; i < n; i++) {
    if (varies(legal, i)) {
      unknown.push(i);
      assert.equal(answers[i], -1);
      assert.deepEqual(certs[i], []);
      continue;
    }
    const expected = bit(legal[0], i);
    assert.equal(answers[i], expected);
    const enough = chosen => all.every(mask => bit(mask, i) === expected || !satisfies(mask, chosen));
    assert.ok(enough(certs[i]));
    assert.equal(certs[i].length, subsets(ids).find(enough).length);
  }
  const covers = scenes => unknown.every(i => varies(scenes, i));
  assert.ok(witnesses.every(mask => legal.includes(mask)));
  assert.ok(covers(witnesses));
  assert.equal(hasSmallerSet(legal, witnesses.length, covers), false);
}

test('every pair of three-window records agrees with an exhaustive oracle', () => {
  const records = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'].flatMap(group =>
    Array.from({ length: group.length + 1 }, (_, count) => [group, count]));
  for (const a of records) {
    for (const b of records) checkOptimal({ n: 3, clues: [a, b] });
  }
});

test('long deductions and partially covered layouts also match the oracle', () => {
  checkOptimal({ n: 8, clues: [] });
  checkOptimal({ n: 8, clues: [
    ['AB', 1], ['BC', 1], ['CD', 1], ['DE', 1], ['EF', 1], ['ABC', 2],
  ] });
  checkOptimal({ n: 6, clues: [['ABC', 1], ['DEF', 2]] });
  checkOptimal({ n: 5, clues: [['ABCDE', 2]] });
});

test('every campaign proof and counterexample agrees with direct enumeration', () => {
  require('../levels.js');
  assert.ok(globalThis.LampLevels.length);
  for (const level of globalThis.LampLevels) {
    checkOptimal(level);
    const { n, clues } = level;
    const all = Array.from({ length: 2 ** n }, (_, i) => i);
    for (const chosen of subsets(clues.map((_, i) => i))) {
      const allowed = all.filter(mask =>
        chosen.every(j => lit(mask, clues[j][0]) === clues[j][1]));
      for (let i = 0; i < n; i++) {
        for (const value of [0, 1]) {
          const { ok, counter } = prove(level, i, value, chosen);
          assert.equal(ok, allowed.every(mask => bit(mask, i) === value), level.name);
          if (ok) assert.equal(counter, null);
          else {
            assert.ok(allowed.includes(counter));
            assert.notEqual(bit(counter, i), value);
          }
        }
      }
    }
  }
});
