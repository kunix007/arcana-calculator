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
- 2026-12-26 · design-direction.md asset_plan still binds /images/bench-mark.png (role section-media, route /, section how-it-works) but no such file exists in public/ and no page references it — hand_off submitted to platform for remo — why: Post-launch advisory A19 (run ver_4def5733-99c re-check): planned-media-not-rendered. Repo-wide grep for bench-mark in app/components/lib/content/scripts/public/worker.mjs: no matches; public/images holds only derived share logos. (from run_63e26d0b-345)
- 2026-12-25 · Compatibility page first-screen "decisions ≤6" advisory (A12) conflicts with the frozen tool-spec: six required date inputs + start = 7 controls minimum; left as-is on purpose. — why: tool-specs.json compatibility inputs (month-a…year-b, all required) and acceptance pair-sample play all six; done-criterion D04 depends on that press. Hiding an input behind a closed More options breaks the fill; emptying partner B disables the start (P17) or  (from run_90ba9e0d-368)

## Lessons
- 2026-12-24 · Verify every write_file/edit_file with run_command (cat + git status --porcelain) before trusting it: turn 10's rewrite of components/native/LegalPage.tsx never reached the runner's disk while read_file kept showing the  — why: Turn 20: git hash-object matched HEAD's old LegalPage while read_file showed the t10 rewrite; only sed on the runner proved the loss. (from run_accabb58-6c8)
- 2026-12-24 · 首页绘制稿里方法 B 纸条写了两条互相否定的路径；1991-12-31 只保留 12+31=43，4+3=7；1+9+9+1=20；7+20=27，2+7=9。 — why: 公开归约与站点记忆要求这一条；草稿自相矛盾会被工程师照抄。 (from run_362279e9-a30-design)
- 2026-12-24 · Kit Points items take `text`, not `body` — the page code must map content section bodies into item text, or titles render with empty bodies silently. — why: Home and contact sections rendered headings with no body text until the body→text mapping was added (confirmed in quick_check t10). (from run_6fa057ed-a6c)
- 2026-12-24 · worker.mjs sets Cache-Control: no-store on every text/html response; only /_next/static/* gets public,max-age=31536000,immutable. — why: The assets layer answers an asset miss with no Content-Type; with nosniff, a stale cached HTML then loads scripts that no longer exist and Firefox blocks them (MIME ""). Found while fixing verify_live console errors. (from run_6fa057ed-a6c)
- 2026-12-24 · HTML must be served with Cache-Control: no-store on the Workers: edge caching (even max-age=0) kept serving stale HTML across deploys and failed verify_live's first checks; no-store fixes it, and hashed_asset_cache still — why: Turn 14: verify_live on the dev worker failed with stale pre-deploy HTML until worker.mjs sent no-store on HTML; the transport probe then passed. (from run_6fa057ed-a6c)
