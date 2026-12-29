"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const levels = require("../levels.js");

// The leftmost digit is A. Keep these checks independent of the game solver.
const expected = [
  ["010", "100"],
  ["001", "010", "100"],
  ["100"],
  ["0011", "0101"],
  ["0101", "1010"],
  ["0101"],
  ["01010", "01101", "10011"],
  ["01100", "11010"],
  ["01001"],
  ["001010", "010100", "100100"],
  ["001001", "010010", "010101", "100100"],
  ["101010"],
  ["0011000", "0100100", "1000011"],
  ["0010001", "0010010", "0100100", "1000100"],
  ["1011010"],
  ["00010110", "00011001", "00101000", "01000100", "10000011"],
  ["00110011", "01101001", "10100101"],
  ["01001001"]
];

function enumerate(n, clues) {
  const layouts = [];
  for (let i = 0; i < 2 ** n; i++) {
    const row = i.toString(2).padStart(n, "0");
    const valid = clues.every(([group, count]) =>
      [...group].filter(letter => row[letter.charCodeAt(0) - 65] === "1").length === count
    );
    if (valid) layouts.push(row);
  }
  return layouts;
}

function unknownCount(layouts) {
  return [...layouts[0]].filter((digit, i) => layouts.some(row => row[i] !== digit)).length;
}

test("18 道题按窗口数递增，各题结构可区分", () => {
  assert.equal(globalThis.LampLevels, levels);
  assert.equal(levels.length, 18);
  assert.equal(new Set(levels.map(level => level.name)).size, levels.length);
  assert.deepEqual(levels[0].clues, [["AB", 1], ["ABC", 1]]);
  const shapes = new Set();
  for (const [i, { n, clues }] of levels.entries()) {
    if (i) assert.ok(n >= levels[i - 1].n);
    // Renaming windows preserves all group sizes and their counts.
    const shape = JSON.stringify([n, clues.map(([g, count]) => [g.length, count]).sort()]);
    assert.ok(!shapes.has(shape), "核对是否仅替换了窗口字母");
    shapes.add(shape);
  }
});

for (const [index, { name, n, clues, tip }] of levels.entries()) {
  test(name + " · 窗口覆盖、全部可行街景和每条记录的必要性", () => {
    assert.ok(Number.isInteger(n) && n >= 3 && n <= 8);
    assert.ok(clues.length > 0 && clues.length <= 6);
    assert.match(name, /[\u4E00-\u9FFF]/);
    assert.match(tip, /[\u4E00-\u9FFF]/);
    const windows = new Set();
    for (const [group, count] of clues) {
      assert.equal(new Set(group).size, group.length);
      assert.ok(Number.isInteger(count) && count > 0 && count < group.length);
      for (const letter of group) windows.add(letter);
    }
    assert.equal([...windows].sort().join(""), "ABCDEFGH".slice(0, n));
    const layouts = enumerate(n, clues);
    assert.ok(layouts.length);
    assert.deepEqual(layouts, expected[index]);
    for (let j = 0; j < clues.length; j++) {
      const withoutOne = clues.filter((_, k) => k !== j);
      assert.ok(enumerate(n, withoutOne).length > layouts.length, "冗余记录 " + clues[j]);
    }
  });
}

test("唯一解、部分确定、全部不确定各六题", () => {
  const counts = [0, 0, 0];
  for (const { n, clues } of levels) {
    const unknown = unknownCount(enumerate(n, clues));
    counts[unknown === 0 ? 0 : unknown === n ? 2 : 1]++;
  }
  assert.deepEqual(counts, [6, 6, 6]);
});

test("一盏灯和四方庭分别至少需要三幅和四幅街景证明所有窗均不确定", () => {
  for (const [name, minimum] of [["一盏灯", 3], ["四方庭", 4]]) {
    const { n, clues } = levels.find(level => level.name === name);
    const rows = enumerate(n, clues);
    let best = Infinity;
    for (let mask = 1; mask < 2 ** rows.length; mask++) {
      const subset = rows.filter((_, i) => mask & (1 << i));
      if (unknownCount(subset) === n) best = Math.min(best, subset.length);
    }
    assert.equal(best, minimum);
  }
});
