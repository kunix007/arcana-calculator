# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-24 · 方法 B 在 1991-12-31 的路径必须写成 12+31=43，4+3=7；1+9+9+1=20；7+20=27，2+7=9。结果只在按下 Show my cards 之后出现。 — why: 公开归约与本轮测量要求，截图里按钮仍停在未就绪文案，文档已写明正确状态。 (from run_ad336eba-6cd)
- 2026-12-24 · 生辰牌归约：各位相加，大于 22 再加各位，22 显示为 The Fool。方法 B 先归约月日，再归约年份，两数相加后再归约。1991-12-31 两法不同（8 与 9）。 — why: 公开公式与首页文案一致，验收样例按此手算。 (from run_ad336eba-6cd)
- 2026-12-24 · 生辰牌结果必须并排显示方法 A 与方法 B，牌名下写出可核验的数字归约路径，不能只给插画牌。 — why: 竞品 Labyrinthos 只给插画牌，访客无法核对；公开公式在 ev_026。 (from run_4d119b14-bc6-design)

## Open issues
_(none yet)_

## Lessons
- 2026-12-24 · HTML must be served with Cache-Control: no-store on the Workers: edge caching (even max-age=0) kept serving stale HTML across deploys and failed verify_live's first checks; no-store fixes it, and hashed_asset_cache still — why: Turn 14: verify_live on the dev worker failed with stale pre-deploy HTML until worker.mjs sent no-store on HTML; the transport probe then passed. (from run_6fa057ed-a6c)
