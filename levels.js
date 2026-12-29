"use strict";

globalThis.LampLevels = [
  {
    name: "初更",
    n: 3,
    clues: [["AB", 1], ["ABC", 1]],
    tip: "第二张记录只多看了一扇窗，亮灯总数变了吗？"
  },
  {
    name: "一盏灯",
    n: 3,
    clues: [["ABC", 1]],
    tip: "让同一盏灯轮流出现在不同位置，看看每次能证明哪几扇窗。"
  },
  {
    name: "转角",
    n: 3,
    clues: [["AB", 1], ["ABC", 1], ["AC", 1]],
    tip: "先比较前两张记录，再把得出的信息带进第三张。"
  },
  {
    name: "移步",
    n: 4,
    clues: [["ABC", 1], ["BCD", 2]],
    tip: "两次都看见了 B 和 C，换掉一扇窗后，亮灯数为什么能多一盏？"
  },
  {
    name: "长廊",
    n: 4,
    clues: [["AB", 1], ["BC", 1], ["CD", 1]],
    tip: "从 A 出发顺着相邻的窗走到底，再换个起点状态走一次。"
  },
  {
    name: "回廊",
    n: 4,
    clues: [["AB", 1], ["BC", 1], ["ACD", 1]],
    tip: "分别假设 B 亮和 B 暗，看看 A 和 C 会占去第三张记录里的几个名额。"
  },
  {
    name: "双檐",
    n: 5,
    clues: [["AB", 1], ["ABCD", 2], ["BDE", 2]],
    tip: "先算出 C 和 D 合计亮几盏，再用 B 和 D 的组合试配 E。"
  },
  {
    name: "隔帘",
    n: 5,
    clues: [["ABC", 2], ["BCD", 2], ["ACE", 1]],
    tip: "第一张和第三张记录都看见了 A 和 C，先比较这两张。"
  },
  {
    name: "巷口",
    n: 5,
    clues: [["ABC", 1], ["ADE", 1], ["BCD", 1], ["CE", 1]],
    tip: "假如 A 亮，前两张记录还给 C 和 E 留了多少余地？"
  },
  {
    name: "两岸",
    n: 6,
    clues: [["ABC", 1], ["CD", 1], ["ABE", 1], ["CDF", 1]],
    tip: "把含有 AB 的两张放在一起，再把含有 CD 的两张放在一起。"
  },
  {
    name: "三岔街",
    n: 6,
    clues: [["ABC", 1], ["CDE", 1], ["AEF", 1]],
    tip: "先找出同时出现在两张记录里的窗，试试每次只点亮其中一扇再补全街景。"
  },
  {
    name: "檐下雨",
    n: 6,
    clues: [["ABC", 2], ["DE", 1], ["ADF", 1], ["CEF", 2]],
    tip: "从 D 和 E 的两种分配出发，检查后两张记录对 F 的要求能否同时满足。"
  },
  {
    name: "小广场",
    n: 7,
    clues: [["ABC", 1], ["ADE", 1], ["BDF", 1], ["CEG", 1]],
    tip: "按第一张记录中亮灯的位置分支，每次优先填已经凑够亮灯数的那一组。"
  },
  {
    name: "全景桥",
    n: 7,
    clues: [["ABCDEFG", 2], ["ABC", 1], ["CDE", 1], ["EFG", 1]],
    tip: "把后三张的亮灯数加起来，想想哪些窗会比全景记录多算一次。"
  },
  {
    name: "斜月",
    n: 7,
    clues: [["ABC", 2], ["CDE", 2], ["EFG", 1], ["ABF", 2], ["BDG", 1]],
    tip: "先比较两张含 AB 的记录，再看第二张和第三张中有哪些窗可以成对抵消。"
  },
  {
    name: "四方庭",
    n: 8,
    clues: [["ABCD", 1], ["AEF", 1], ["BEG", 1], ["CFH", 1]],
    tip: "把第一张记录的四种选择逐一试过，留意哪种选择还能补出不同的后半排。"
  },
  {
    name: "隔街相望",
    n: 8,
    clues: [["ABCD", 2], ["CDEF", 2], ["EFGH", 2], ["ACEG", 2], ["BFG", 1]],
    tip: "先用前三张记录比较 AB 和 EF 的亮灯数，再按最后一张中亮灯的位置分支。"
  },
  {
    name: "天将明",
    n: 8,
    clues: [["ABC", 1], ["CDE", 1], ["EFG", 1], ["AGH", 1], ["BDF", 1], ["DFH", 1]],
    tip: "从最后两张比较 B 和 H，再依次比较第一张与第四张、第二张与第三张。"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = globalThis.LampLevels;
}
