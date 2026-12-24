// Contrast measurement on the deployed pages: for the pairs a visitor actually
// reads (body text, muted small print, button label on its fill, input edge on
// the card, header/footer links) the script reads computed colors in the real
// page and computes WCAG ratios. Text needs 4.5:1, control edges 3:1.
// Run by verify_live with SHIPSITE_URL set.
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/+$/, "");
const BROWSER = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();

const lum = ([r, g, b]) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const parse = (s) => (s.match(/\d+(\.\d+)?/g) ?? []).map(Number).slice(0, 3);
function ratio(fg, bg) {
  const l1 = lum(parse(fg));
  const l2 = lum(parse(bg));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS = [
  { page: "/", name: "body text on page ground", sel: "main p", min: 4.5 },
  { page: "/", name: "primary button label on its fill", sel: "#btn", min: 4.5 },
  { page: "/", name: "muted hint on tool card", sel: ".ss-hint, .ss-field-value", min: 4.5 },
  { page: "/", name: "field control edge on card", sel: "#bd", min: 3, edge: true },
  { page: "/", name: "header nav link on header", sel: "header nav a", min: 4.5 },
  { page: "/", name: "footer link on footer", sel: "footer a", min: 4.5 },
  { page: "/contact/", name: "contact label on card", sel: "#contact-email", min: 3, edge: true },
  { page: "/cookies/", name: "legal body text", sel: "main p", min: 4.5 },
];

const browser = await (BROWSER === "webkit" ? webkit : chromium).launch();
const page = await browser.newPage();

let bad = [];
for (const pair of PAIRS) {
  await page.goto(`${BASE}${pair.page}`, { waitUntil: "networkidle" });
  const got = await page.evaluate(({ sel, edge }) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    // effective background: nearest ancestor that paints one
    let bg = "rgba(0, 0, 0, 0)";
    let node = el;
    while (node && node !== document.documentElement) {
      const b = getComputedStyle(node).backgroundColor;
      if (b && !b.includes("0, 0, 0, 0") && b !== "transparent") { bg = b; break; }
      node = node.parentElement;
    }
    if (bg === "rgba(0, 0, 0, 0)") bg = getComputedStyle(document.body).backgroundColor;
    const edgeColor = cs.borderTopColor && cs.borderTopWidth !== "0px" ? cs.borderTopColor : cs.outlineColor;
    return { color: cs.color, bg, edgeColor };
  }, { sel: pair.sel, edge: pair.edge });
  if (!got) {
    bad.push(`${pair.name}: element not found (${pair.sel})`);
    console.log(`MEASURE {"name":"${pair.name}","ok":false,"value":0,"unit":":1","detail":"element not found: ${pair.sel}"}`);
    continue;
  }
  const r = ratio(pair.edge ? got.edgeColor : got.color, got.bg);
  const ok = r >= pair.min;
  if (!ok) bad.push(`${pair.name}: ${r.toFixed(2)}:1 (needs ${pair.min})`);
  console.log(`MEASURE {"name":"${pair.name}","ok":${ok},"value":${r.toFixed(2)},"unit":":1","detail":"bounds >= ${pair.min} · ${pair.page}"}`);
}
await browser.close();
process.exit(bad.length === 0 ? 0 : 1);
