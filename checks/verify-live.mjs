// Arcana Calculator — the site's own end-to-end gate, run against the deployed
// preview by verify_live (SHIPSITE_URL, SHIPSITE_BROWSER). It drives the real
// page the way a visitor does: the birth-card tool through every state (not
// ready → error → ready → result → changed input → worked example → phone),
// the contact form through its error and success paths, and every legal page.
// No media plays on this site, so there are no play/pause or download checks
// to make; there is no share link either. Exits 0 only when everything passed.
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/+$/, "");
const BROWSER = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();

const results = {
  controls: [],
  downloads: [],
  share: { ok: true, detail: "no share feature on this site" },
  overflow: [],
  consoleErrors: [],
  failedRequests: [],
};
const failures = [];

function ok(name, cond, detail) {
  results.controls.push({ name, ok: !!cond, detail: String(detail ?? "").slice(0, 180) });
  if (!cond) failures.push(name);
}

/* ---- independent recompute of the engine (not imported from the site) ---- */
const NAMES = {
  1: "The Magician", 2: "The High Priestess", 3: "The Empress", 4: "The Emperor",
  5: "The Hierophant", 6: "The Lovers", 7: "The Chariot", 8: "Strength",
  9: "The Hermit", 10: "Wheel of Fortune", 11: "Justice", 12: "The Hanged Man",
  13: "Death", 14: "Temperance", 15: "The Devil", 16: "The Tower",
  17: "The Star", 18: "The Moon", 19: "The Sun", 20: "Judgement",
  21: "The World", 22: "The Fool",
};
const digitSum = (n) => String(n).split("").reduce((s, c) => s + Number(c), 0);
const reduce22 = (n) => { while (n > 22) n = digitSum(n); return n === 0 ? 22 : n; };
function expectedPair(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const digits = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
  const a = reduce22(digits.split("").reduce((s, c) => s + Number(c), 0));
  const part = reduce22(m + d);
  const year = reduce22(digitSum(y));
  const b = reduce22(part + year);
  return { a, b };
}

function wire(page) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.includes("Report Only") || text.includes("report-only mode")) return;
    results.consoleErrors.push(text.slice(0, 220));
  });
  page.on("requestfailed", (req) => {
    // A cancelled load is the browser dropping a request at navigation or
    // page close (an analytics beacon, a cut-off prefetch) — Chromium words
    // it net::ERR_ABORTED, WebKit "Load request cancelled". No server fault;
    // real failures still surface as HTTP >= 400 responses below.
    const err = req.failure()?.errorText ?? "";
    if (/aborted|cancelled|canceled/i.test(err)) return;
    const u = req.url();
    if (u.startsWith(BASE)) results.failedRequests.push(`${err || "failed"} ${u.slice(BASE.length) || "/"}`.slice(0, 200));
  });
  page.on("response", (res) => {
    const u = res.url();
    if (u.startsWith(BASE) && res.status() >= 400) results.failedRequests.push(`HTTP ${res.status()} ${u.slice(BASE.length) || "/"}`.slice(0, 200));
  });
}

async function readCards(page) {
  return page.evaluate(() => {
    const out = document.querySelector("[data-tool-output]");
    const cards = [...out.querySelectorAll(".ss-proof")].map((el) => ({
      number: el.querySelector(".ss-proof-number")?.textContent?.trim() ?? "",
      name: el.querySelector(".ss-proof-name")?.textContent?.trim() ?? "",
      path: el.querySelector(".ss-proof-path-steps")?.textContent?.trim() ?? "",
    }));
    return {
      state: document.querySelector("#tool")?.getAttribute("data-state") ?? "",
      echo: out.querySelector(".ss-date-echo")?.textContent?.trim() ?? "",
      cards,
      agreeLine: out.querySelector(".ss-agree")?.textContent?.trim() ?? "",
    };
  });
}

async function runToolFlow(page, tag) {
  const tool = page.locator("#tool");
  ok(`${tag} tool root`, (await tool.count()) === 1 && (await tool.getAttribute("data-capability")) === "birth-card-pair", await tool.getAttribute("data-capability"));

  // idle: nothing is drawn before there is a result (the result area is empty,
  // no placeholder, no figure) and the primary reads its not-ready state
  const idle = await page.evaluate(() => {
    const out = document.querySelector("[data-tool-output]");
    const btn = document.querySelector("#btn");
    return {
      hasOutput: !!out,
      proofCount: out ? out.querySelectorAll(".ss-proof").length : -1,
      outText: out ? (out.textContent ?? "").trim() : "",
      btnLabel: btn ? (btn.textContent ?? "").trim() : "",
      btnAriaDisabled: btn ? btn.getAttribute("aria-disabled") : null,
    };
  });
  ok(
    `${tag} idle output empty`,
    idle.hasOutput && idle.proofCount === 0 && idle.outText === "",
    `proofs ${idle.proofCount}, text "${idle.outText.slice(0, 40)}"`,
  );
  ok(
    `${tag} idle primary not ready`,
    idle.btnLabel === "Add a birth date" && idle.btnAriaDisabled === "true",
    `"${idle.btnLabel}" aria-disabled=${idle.btnAriaDisabled}`,
  );

  // not ready: label says what is missing, one hue kept, aria-disabled
  const btn = page.locator("#btn");
  const notReadyLabel = (await btn.textContent()).trim();
  ok(`${tag} not-ready label`, notReadyLabel === "Add a birth date", notReadyLabel);
  ok(`${tag} not-ready aria-disabled`, (await btn.getAttribute("aria-disabled")) === "true", await btn.getAttribute("aria-disabled"));

  // pressing it answers by pointing at the empty input (a visitor's click
  // lands on an aria-disabled button; force mirrors a real pointer press,
  // which Playwright otherwise refuses as "not enabled")
  await btn.click({ force: true });
  await page.waitForTimeout(120);
  const focusIsInput = await page.evaluate(() => document.activeElement?.id === "bd");
  ok(`${tag} empty press focuses input`, focusIsInput, await page.evaluate(() => document.activeElement?.id));
  const errState = await page.locator("#tool").getAttribute("data-state");
  ok(`${tag} empty press error state`, errState === "error", errState);

  // an impossible calendar day: refused with a visible message by the field
  await page.fill("#bd", "1991-02-30"); // not a real calendar date
  await page.click("#btn", { force: true });
  await page.waitForTimeout(120);
  const badMsg = await page.locator(".ss-hint").textContent();
  ok(`${tag} impossible date message`, /cannot be read/i.test(badMsg ?? ""), badMsg?.trim().slice(0, 80));
  ok(`${tag} impossible date invalid flag`, (await page.locator("#bd").getAttribute("aria-invalid")) === "true", "aria-invalid");

  // ready: the verb, then Enter submits from the input
  await page.fill("#bd", "1990-07-15");
  const readyLabel = (await btn.textContent()).trim();
  ok(`${tag} ready label`, readyLabel === "Show my cards", readyLabel);
  ok(`${tag} ready clears aria-disabled`, (await btn.getAttribute("aria-disabled")) === null, "no aria-disabled");
  await page.press("#bd", "Enter");
  await page.waitForTimeout(150);
  const r1 = await readCards(page);
  const e1 = expectedPair("1990-07-15");
  ok(`${tag} result state`, r1.state === "success", r1.state);
  ok(`${tag} echo`, r1.echo === "Born 15 July 1990", r1.echo);
  ok(`${tag} two cards`, r1.cards.length === 2, `got ${r1.cards.length}`);
  ok(
    `${tag} 1990-07-15 A/B vs recompute`,
    Number(r1.cards[0]?.number) === e1.a && Number(r1.cards[1]?.number) === e1.b && r1.cards[0]?.name === NAMES[e1.a] && r1.cards[1]?.name === NAMES[e1.b],
    `got A ${r1.cards[0]?.number} ${r1.cards[0]?.name} / B ${r1.cards[1]?.number} ${r1.cards[1]?.name}, want ${e1.a} ${NAMES[e1.a]} / ${e1.b} ${NAMES[e1.b]}`,
  );
  ok(`${tag} paths printed`, (r1.cards[0]?.path ?? "").includes("=") && (r1.cards[1]?.path ?? "").includes("="), (r1.cards[0]?.path ?? "").slice(0, 60));

  // first screen: input + primary inside 900px; result starts on screen
  const fs = await page.evaluate(() => {
    const vh = window.innerHeight;
    const rect = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const bd = rect("#bd"); const bt = rect("#btn"); const out = rect("[data-tool-output]");
    return { vh, bdBottom: bd?.bottom, btnBottom: bt?.bottom, outTop: out?.top, outBottom: out?.bottom };
  });
  ok(`${tag} input on first screen`, fs.bdBottom <= fs.vh, `input bottom ${Math.round(fs.bdBottom)} / vh ${fs.vh}`);
  ok(`${tag} button on first screen`, fs.btnBottom <= fs.vh, `button bottom ${Math.round(fs.btnBottom)} / vh ${fs.vh}`);
  ok(`${tag} result starts on screen`, fs.outTop !== null && fs.outTop <= fs.vh, `result top ${Math.round(fs.outTop)} / vh ${fs.vh} (bottom ${Math.round(fs.outBottom)})`);

  // More options: optional fields accepted, result unchanged by them
  await page.locator(".ss-tool-more summary").click();
  await page.fill("#opt-name", "Rosa");
  await page.fill("#opt-place", "Lisbon");
  await page.click("#btn");
  await page.waitForTimeout(150);
  const r2 = await readCards(page);
  ok(`${tag} optional fields do not change result`, Number(r2.cards[0]?.number) === e1.a && Number(r2.cards[1]?.number) === e1.b, `A ${r2.cards[0]?.number} B ${r2.cards[1]?.number}`);

  // the worked example: fills 1991-12-31 and the result is The Hermit twice,
  // with the owner-decided Method B path printed for checking
  await page.locator("[data-shipsite-sample] button").click();
  const filled = await page.inputValue("#bd");
  ok(`${tag} sample fills date`, filled === "1991-12-31", filled);
  await page.click("#btn");
  await page.waitForTimeout(150);
  const r3 = await readCards(page);
  const e3 = expectedPair("1991-12-31");
  ok(`${tag} sample echo`, r3.echo === "Born 31 December 1991", r3.echo);
  ok(
    `${tag} sample Hermit pair`,
    Number(r3.cards[0]?.number) === e3.a && r3.cards[0]?.name === "The Hermit" && Number(r3.cards[1]?.number) === e3.b && r3.cards[1]?.name === "The Hermit",
    `A ${r3.cards[0]?.number} ${r3.cards[0]?.name} / B ${r3.cards[1]?.number} ${r3.cards[1]?.name}`,
  );
  const bPath = r3.cards[1]?.path ?? "";
  ok(
    `${tag} Method B path (owner formula)`,
    bPath.includes("12+31=43") && bPath.includes("4+3=7") && bPath.includes("1+9+9+1=20") && bPath.includes("7+20=27") && bPath.includes("2+7=9"),
    bPath.slice(0, 90),
  );

  // a genuine split: 1999-12-31 → A 8 Strength / B 17 The Star
  await page.fill("#bd", "1999-12-31");
  await page.click("#btn");
  await page.waitForTimeout(150);
  const r4 = await readCards(page);
  ok(
    `${tag} 1999-12-31 split`,
    Number(r4.cards[0]?.number) === 8 && r4.cards[0]?.name === "Strength" && Number(r4.cards[1]?.number) === 17 && r4.cards[1]?.name === "The Star",
    `A ${r4.cards[0]?.number} ${r4.cards[0]?.name} / B ${r4.cards[1]?.number} ${r4.cards[1]?.name}`,
  );
  ok(`${tag} split explained`, /split/i.test(r4.agreeLine), r4.agreeLine.slice(0, 80));

  // the worked-example aside exists and is marked as a sample
  ok(`${tag} sample marked`, (await page.locator("[data-shipsite-sample]").count()) === 1, "data-shipsite-sample");
}

async function contactFlow(page, tag) {
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  const status = page.locator("[data-shipsite-status]");
  ok(`${tag} status line contract`, (await status.count()) === 1 && (await status.getAttribute("role")) === "status", "role=status");

  // empty message refused next to the form
  await page.fill("#contact-email", "reader@example.com");
  await page.click("[data-shipsite-contact] button[type=submit]");
  await page.waitForTimeout(120);
  ok(`${tag} missing message`, /few words/i.test((await status.textContent()) ?? ""), ((await status.textContent()) ?? "").trim().slice(0, 70));

  // bad reply address refused
  await page.fill("#contact-email", "not-an-email");
  await page.fill("#contact-message", "Testing the form with a bad address.");
  await page.click("[data-shipsite-contact] button[type=submit]");
  await page.waitForTimeout(120);
  ok(`${tag} bad email`, /reply address cannot be read/i.test((await status.textContent()) ?? ""), ((await status.textContent()) ?? "").trim().slice(0, 70));

  // a real message: stored by the site's Worker, confirmed in the status line
  const respPromise = page.waitForResponse((r) => r.url().includes("/api/_site/contact"), { timeout: 15000 });
  await page.fill("#contact-email", "verify-live@example.com");
  await page.fill("#contact-message", "Automated end-to-end check of the contact form.");
  await page.click("[data-shipsite-contact] button[type=submit]");
  const resp = await respPromise;
  await page.waitForTimeout(200);
  const stored = /stored/i.test((await status.textContent()) ?? "");
  ok(`${tag} message stored`, resp.status() === 200 && stored, `HTTP ${resp.status()} · ${((await status.textContent()) ?? "").trim().slice(0, 60)}`);
}

const PAGES = ["/", "/contact/", "/privacy/", "/terms/", "/cookies/"];

async function main() {
  const launch = BROWSER === "webkit" ? webkit : chromium;
  const browser = await launch.launch();

  /* ---------- desktop 1440x900 ---------- */
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  wire(page);

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await runToolFlow(page, "desktop");

  // chrome: header nav marks the inner page's own link with aria-current; the
  // kit folds the home link into the brand (the brand is the way home), so on
  // / no row link may claim page, and the footer still reaches every page.
  const chrome = await page.evaluate(() => {
    const headerLinks = [...document.querySelectorAll("header a[href]")].map((a) => a.getAttribute("href"));
    const footerLinks = [...document.querySelectorAll("footer a[href]")].map((a) => a.getAttribute("href"));
    const current = [...document.querySelectorAll("header a[aria-current=page]")].map((a) => a.getAttribute("href"));
    const skip = document.querySelector("a[href='#main'], a[href='/#main'], a[href$='#main']");
    return { headerLinks, footerLinks, current, skip: !!skip };
  });
  for (const p of PAGES) ok(`footer reaches ${p}`, chrome.footerLinks.includes(p), "footer link");
  ok(`nav aria-current on /`, chrome.current.length === 0, `claims page: ${JSON.stringify(chrome.current)}`);
  ok("header reaches /contact/", chrome.headerLinks.includes("/contact/"), chrome.headerLinks.join(","));
  ok("skip link present", chrome.skip, "a[href$=#main]");

  await contactFlow(page, "desktop");
  const onContact = await page.evaluate(() =>
    [...document.querySelectorAll("header a[aria-current=page]")].map((a) => a.getAttribute("href")));
  // The kit renders the nav row and the phone drawer with the same links, so the
  // current page's link legitimately appears twice; every claim must name it.
  ok(`nav aria-current on /contact/`, onContact.length > 0 && onContact.every((h) => h === "/contact/"), JSON.stringify(onContact));

  for (const p of ["/privacy/", "/terms/", "/cookies/"]) {
    await page.goto(`${BASE}${p}`, { waitUntil: "networkidle" });
    const h1 = (await page.locator("h1").first().textContent())?.trim() ?? "";
    const bodyLen = (await page.locator("main").textContent())?.length ?? 0;
    ok(`${p} h1 + body`, h1.length > 3 && bodyLen > 400, `h1 "${h1.slice(0, 50)}" · ${bodyLen} chars`);
  }
  await ctx.close();

  /* ---------- phone 390x844, no WebGPU ---------- */
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await phone.addInitScript(() => { delete Navigator.prototype.gpu; });
  const ppage = await phone.newPage();
  wire(ppage);

  await ppage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const phoneTool = await ppage.evaluate(() => {
    const t = document.querySelector("#tool")?.getBoundingClientRect();
    return { top: t?.top, bottom: t?.bottom, vh: window.innerHeight };
  });
  ok("phone tool on first screen", phoneTool.top <= phoneTool.vh, `tool top ${Math.round(phoneTool.top)} / vh ${phoneTool.vh}`);
  await runToolFlow(ppage, "phone");

  for (const p of PAGES) {
    await ppage.goto(`${BASE}${p}`, { waitUntil: "networkidle" });
    const w = await ppage.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    ok(`no overflow at 390 ${p}`, w.scroll <= w.inner + 1, `scrollWidth ${w.scroll} / viewport ${w.inner}`);
  }
  await phone.close();

  await browser.close();

  results.overflow = [];
  const allOk = failures.length === 0 && results.consoleErrors.length === 0 && results.failedRequests.length === 0;
  console.log("VERIFY_LIVE " + JSON.stringify(results));
  if (!allOk) {
    console.error("FAILED: " + failures.join("; "));
    if (results.consoleErrors.length) console.error("consoleErrors: " + results.consoleErrors.join(" | ").slice(0, 600));
    if (results.failedRequests.length) console.error("failedRequests: " + results.failedRequests.join(" | ").slice(0, 600));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("VERIFY_LIVE " + JSON.stringify(results));
  console.error(String(err?.stack ?? err).slice(0, 900));
  process.exit(1);
});
