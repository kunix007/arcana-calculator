// Independent recompute of the birth-card engine against the deployed site:
// for each date the script computes Method A and Method B with its own math
// (digit sums reduced into 1–22; B reduces month+day and year separately) and
// compares with the numbers, names and printed paths the rendered tool shows.
// Run by verify_live with SHIPSITE_URL set.
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/+$/, "");
const BROWSER = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();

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
function expected(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const digits = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
  const a = reduce22(digits.split("").reduce((s, c) => s + Number(c), 0));
  const part = reduce22(m + d);
  const year = reduce22(digitSum(y));
  const b = reduce22(part + year);
  return { a, b };
}

// real dates across centuries, leap days, both an agreeing pair and a split
const DATES = [
  "1990-07-15", "1991-12-31", "1999-12-31", "2000-01-01",
  "1976-02-29", "1985-11-23", "1900-01-01", "2024-02-29",
];

const browser = await (BROWSER === "webkit" ? webkit : chromium).launch();
const page = await browser.newPage();
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });

let matched = 0;
const detail = [];
for (const date of DATES) {
  await page.fill("#bd", date);
  await page.click("#btn");
  await page.waitForTimeout(120);
  const got = await page.evaluate(() =>
    [...document.querySelectorAll("[data-tool-output] .ss-proof")].map((el) => ({
      number: el.querySelector(".ss-proof-number")?.textContent?.trim() ?? "",
      name: el.querySelector(".ss-proof-name")?.textContent?.trim() ?? "",
      path: el.querySelector(".ss-proof-path-steps")?.textContent?.trim() ?? "",
    })),
  );
  const want = expected(date);
  const okPair =
    got.length === 2 &&
    Number(got[0].number) === want.a && got[0].name === NAMES[want.a] &&
    Number(got[1].number) === want.b && got[1].name === NAMES[want.b];
  if (okPair) matched += 1;
  detail.push(`${date}: A ${got[0]?.number}/${want.a} B ${got[1]?.number}/${want.b}${okPair ? "" : " MISMATCH"}`);
}

// the printed arithmetic must be checkable: owner formula for 1991-12-31 B
await page.fill("#bd", "1991-12-31");
await page.click("#btn");
await page.waitForTimeout(120);
const bPath = await page.evaluate(() => document.querySelectorAll("[data-tool-output] .ss-proof-path-steps")[1]?.textContent?.trim() ?? "");
const pathOk = bPath.includes("12+31=43") && bPath.includes("4+3=7") && bPath.includes("1+9+9+1=20") && bPath.includes("7+20=27") && bPath.includes("2+7=9");

await browser.close();

const allOk = matched === DATES.length && pathOk;
console.log(`MEASURE {"name":"engine recompute vs rendered tool","ok":${matched === DATES.length},"value":${matched},"unit":"of ${DATES.length} dates","detail":"${detail.join("; ").slice(0, 300)}"}`);
console.log(`MEASURE {"name":"method B printed path (owner formula)","ok":${pathOk},"value":"${bPath.slice(0, 60)}","unit":"string","detail":"12+31=43, 4+3=7; 1+9+9+1=20; 7+20=27, 2+7=9"}`);
process.exit(allOk ? 0 : 1);
