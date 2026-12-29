# 谁亮着 · 十八夜巡查

**[下载 lamps-1.0.0.html](https://github.com/phonru/lamps/raw/refs/heads/main/releases/lamps-1.0.0.html)**　下载后用近期 Edge 或 Chrome 打开，无需服务器。

[开始游戏](releases/lamps-1.0.0.html)　·　[街景截图](screens/street.png)　·　[手机操作](screens/mobile.png)

原创单人推理游戏。不必猜灯的实际状态。你的任务是用证据说明哪些窗**必亮**、**必暗**，哪些窗根本**无法确定**。场景、关卡、文字与求解程序均为本项目制作。无广告、无联网、无倒计时。

## 第一夜怎么玩

- 点窗试灯，也能按 A 到 H。窗下显示草稿灯光，右边的判断区记录已证明的结论。记录旁的数字是“草稿实亮数 / 要求亮灯数”。
- 只点亮 A，收录这幅街景。熄掉 A，只点亮 B，收录第二幅。两种摆法都成立，A、B 一亮一暗，因此两扇都不能确定。
- AB 亮一扇，ABC 也只亮一扇，多出的 C 只能暗。选 C，勾选两条记录，提交「C 必暗」。后续关卡也可以先做推断，再摆街景。
- 推断失败时，可试摆反例。反例仅须满足已勾选的记录。加入能排除反例的其他记录再试。

每夜最多 3 星。完成得一星，无误判且没有查看提示加一星，所有确定窗均用最短证明且街景数最少再加一星。唯一解关卡无需保留街景。可在街景册移除冗余布局，支持不足的结论会同步撤回。结案页可选择展开参考证明。选关自由，重开当前关保留历史最佳。成绩和进度只写入此浏览器本地存储，移动文件、私密窗口或浏览器清理可能丢失。

## 题库与验收

18 题中唯一解、部分确定、全部不定各 6 题，共 99 扇窗。每题最多枚举 256 种摆法，推断需排除选中记录下的所有反例。最短证明由子集枚举，最少景数由覆盖状态搜索得到。难度按预期推理步骤排序，未做真人难度标定。

29 项 Node 测试通过，逐题独立枚举关卡、最短结论及不确定窗证据。Edge 159 中的自动玩家按实际按钮和键盘打通 18 关并获得 54 星，检查了刷新、误判、重来、提示确认、八窗相邻点击和窄屏大字试灯键。已修正亮光截获隔壁点击、唯一布局的错误提示和结案后重复弹窗。自动解题验证可完成性，不能代替真人趣味评价。下一步应观察新玩家能否自行解释“不定”的证据。

```powershell
node --test "tests/*.test.cjs"
python build.py
node tests/browser.cjs releases/lamps-1.0.0.html
```

## 本地开发环境

发布包已在 releases 目录。用 Python 3.10+ 执行 `python build.py` 重建。自动化浏览器测试另用 Node.js 24 和 Playwright，可使用近期 Edge 或 Playwright Chromium。测试临时输出不进入发布包。

## 许可

Copyright (c) 2026 phonru

本项目采用 [MIT + NO CLAUDE License（MITNC-1.0）](LICENSE)。这是带有 Anthropic 排除条款的源码可用许可证。使用和再分发须遵守完整许可，包括第 2 条及其独立用户例外。第三方软件和标准保留各自的权利与条款。

Source available under [MITNC-1.0](LICENSE), with an Anthropic exclusion. See the [original license text](https://github.com/the-shop/mitnc/blob/v1.0/LICENSE).
