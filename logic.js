(function () {
  'use strict';

  function size(bits) {
    let total = 0;
    while (bits) {
      bits &= bits - 1;
      total++;
    }
    return total;
  }

  function compile({ n, clues }) {
    if (!Number.isInteger(n) || n < 3 || n > 8 || !Array.isArray(clues) || clues.length > 6) {
      throw new RangeError('每题需有 3 至 8 扇窗，至多 6 条记录');
    }
    return Array.from(clues, ([letters, count]) => {
      if (typeof letters !== 'string' || !/^[A-H]+$/.test(letters)) {
        throw new TypeError('窗口编号须为 A 至 H');
      }
      let bits = 0;
      for (const letter of letters) bits |= 1 << (letter.charCodeAt(0) - 65);
      if (bits >= 1 << n || size(bits) !== letters.length) {
        throw new RangeError('记录含越界或重复的窗口');
      }
      if (!Number.isInteger(count) || count < 0 || count > letters.length) {
        throw new RangeError('记录中的亮灯数无效');
      }
      return { bits, count };
    });
  }

  function checkMask(n, mask) {
    if (!Number.isInteger(mask) || mask < 0 || mask >= 1 << n) {
      throw new RangeError('布局超出窗口范围');
    }
  }

  function counts(level, mask) {
    const rules = compile(level);
    checkMask(level.n, mask);
    return rules.map(rule => size(rule.bits & mask));
  }

  // Each candidate carries a bit for every record it contradicts.
  function conflicts(rules, mask) {
    let failed = 0;
    for (let i = 0; i < rules.length; i++) {
      if (size(rules[i].bits & mask) !== rules[i].count) failed |= 1 << i;
    }
    return failed;
  }

  function coverage(level, scenes) {
    const rules = compile(level);
    if (!Array.isArray(scenes)) throw new TypeError('请提供布局数组');
    let changed = 0;
    for (const mask of scenes) {
      checkMask(level.n, mask);
      if (conflicts(rules, mask)) throw new RangeError('布局不符合全部记录');
      changed |= mask ^ scenes[0];
    }
    return changed;
  }

  function prove(level, index, value, chosen) {
    const rules = compile(level);
    if (!Number.isInteger(index) || index < 0 || index >= level.n || (value !== 0 && value !== 1)) {
      throw new RangeError('窗口编号或结论无效');
    }
    if (!Array.isArray(chosen)) throw new TypeError('请提供记录编号数组');
    let selected = 0;
    for (const id of chosen) {
      if (!Number.isInteger(id) || id < 0 || id >= rules.length) throw new RangeError('记录编号无效');
      selected |= 1 << id;
    }
    let possible = false;
    for (let mask = 0; mask < 1 << level.n; mask++) {
      if (conflicts(rules, mask) & selected) continue;
      possible = true;
      if (((mask >> index) & 1) !== value) return { ok: false, counter: mask };
    }
    if (!possible) throw new Error('所选记录无解');
    return { ok: true, counter: null };
  }

  // With the first scene fixed, every other scene contributes the windows
  // that differ from it. BFS visits each union once, in order of scene count.
  function minimumScenes(solutions, target) {
    if (!target) return [];
    const legal = new Set(solutions);
    for (const first of solutions) {
      if (legal.has(first ^ target)) return [first, first ^ target];
    }
    let best = null;
    for (const first of solutions) {
      const paths = new Map([[0, [first]]]);
      for (const [seen, path] of paths) {
        if (best && path.length + 1 >= best.length) break;
        for (const scene of solutions) {
          const next = seen | (scene ^ first);
          if (paths.has(next)) continue;
          paths.set(next, [...path, scene]);
          if (next === target) {
            best = paths.get(next);
            if (best.length === 3) return best; // Pairs were excluded above.
            break;
          }
        }
      }
    }
    return best;
  }

  function analyze(level) {
    const rules = compile(level);
    const failures = Array.from({ length: 1 << level.n }, (_, mask) => conflicts(rules, mask));
    const solutions = [];
    for (let mask = 0; mask < failures.length; mask++) {
      if (!failures[mask]) solutions.push(mask);
    }
    if (!solutions.length) throw new Error('记录互相矛盾，本题无解');
    const target = solutions.reduce((bits, mask) => bits | (mask ^ solutions[0]), 0);
    const answers = Array.from({ length: level.n }, (_, i) =>
      target & (1 << i) ? -1 : (solutions[0] >> i) & 1);
    const subsets = Array.from({ length: 1 << rules.length }, (_, i) => i);
    subsets.sort((a, b) => size(a) - size(b) || a - b);
    const certs = answers.map((value, i) => {
      if (value === -1) return [];
      const selected = subsets.find(group => failures.every((failed, mask) =>
        (failed & group) || ((mask >> i) & 1) === value));
      return rules.flatMap((_, id) => selected & (1 << id) ? [id] : []);
    });
    return { solutions, answers, certs, witnesses: minimumScenes(solutions, target) };
  }

  const api = { analyze, prove, coverage, counts };
  globalThis.LampLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
