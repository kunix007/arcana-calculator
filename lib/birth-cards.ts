// The birth-card pair engine. Method A — the birth-card convention: the
// month, the day and the last two digits of the year added as one sum
// (12+31+91=134 for 31 December 1991), reduced into 1–22. Method B reads the
// year apart: month+day reduced first, the four-digit year reduced on its own,
// then the two added. The reduction rules and the two methods' printed paths
// are the owner's decision of 2026-12-24: for 1991-12-31 Method B must read
// 12+31=43, 4+3=7; 1+9+9+1=20; 7+20=27, 2+7=9, the two methods split 8 and 9
// on this date, and the acceptance sample checks both card names. Card names
// and keywords come from the site's own Major Arcana dataset; the one-line
// readings are this site's.
import { data } from "./datasets/major-arcana-cards";

export type BirthCard = {
  number: number;
  name: string;
  keywords: string;
  reading: string;
  path: string;
};

export type BirthCardPair = {
  dateEcho: string;
  a: BirthCard;
  b: BirthCard;
  agree: boolean;
};

type CardInfo = { name: string; keywords: string };

/** name + keywords per arcana number, from the dataset (22 doubles as The Fool, numbered 0). */
const cardTable = new Map<number, CardInfo>();
for (const record of data.records) {
  const num = Number(record.fields["arcana-number"]);
  if (!Number.isInteger(num) || num < 0 || num > 22 || cardTable.has(num)) continue;
  cardTable.set(num, { name: record.name, keywords: record.fields["keywords"] ?? "" });
  if (num === 0) cardTable.set(22, cardTable.get(num)!);
  if (num === 22 && !cardTable.has(0)) cardTable.set(0, cardTable.get(num)!);
}

const fool = cardTable.get(22) ?? cardTable.get(0) ?? { name: "The Fool", keywords: "New beginnings, innocence, spontaneity" };

/** One-line readings, this site's own words: symbolic, not predictive. */
const READINGS: Record<number, string> = {
  1: "A mind that turns an idea into something real — the card of beginning with the tools already in hand.",
  2: "Quiet knowing: listening before speaking, and trusting what you already sense.",
  3: "Patience that grows things — care, practicality, and the slow building of something worth having.",
  4: "Structure and steady authority; rules that protect more than they confine.",
  5: "Tradition and learning — a teacher, a lineage, or the comfort of doing things the proper way.",
  6: "A choice made with the heart, and the harmony that follows an honest decision.",
  7: "Forward motion under control: willpower steering a strong momentum toward a clear goal.",
  8: "Courage that persuades rather than forces — strength as patience with a firm, kind grip.",
  9: "A deliberate step back: solitude chosen to find your own answer, lamp in hand.",
  10: "A turn of the wheel — change arriving from outside, luck and cycles larger than one plan.",
  11: "Fairness and accountability: weighing a situation honestly, your own part included.",
  12: "A changed angle of view — pausing one way of living so a different one can be seen.",
  13: "Change that clears the ground: an ending that makes room, not loss for its own sake.",
  14: "Measure and mixing — the patient art of blending opposites into something workable.",
  15: "The chains worth examining: attachment, appetite, or a bargain that costs more than it shows.",
  16: "Sudden upheaval that reveals what was shaky, and clears it honestly.",
  17: "Hope after a storm — calm, inspiration, and the slow mending that follows a hard time.",
  18: "A path lit dimly: imagination and doubt together, where not everything is what it looks like.",
  19: "Warmth and clarity — vitality and success enjoyed openly.",
  20: "An honest reckoning: a call to review your life plainly and rise to what it asks.",
  21: "Completion — a circle closing, a chapter made whole.",
  22: "A beginning in which you still have permission to change your mind.",
};
READINGS[22] = data.records.find((r) => r.name === "The Fool")?.fields["upright-meaning"] ?? READINGS[22]!;

const digitSum = (n: number): number => String(n).split("").reduce((s, ch) => s + Number(ch), 0);
const digitsPath = (n: number): string => String(n).split("").join("+");
const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Digit sums, repeated while above 22. 0 is not reachable here, but 22 lands as The Fool. */
export function reduceTo22(n: number): number {
  while (n > 22) n = digitSum(n);
  return n === 0 ? 22 : n;
}

export type ParsedDate = { y: number; m: number; d: number };

/** Accepts YYYY-MM-DD (also / . or spaces as separators); checks it is a real calendar day. */
export function parseBirthDate(input: string): ParsedDate | null {
  const text = input.trim().replace(/[/.\s]+/g, "-");
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (y < 1 || y > 9999 || m < 1 || m > 12 || d < 1) return null;
  const probe = new Date(y, m - 1, d);
  if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) return null;
  return { y, m, d };
}

function cardOf(n: number, path: string): BirthCard {
  const info = (n === 22 ? fool : cardTable.get(n)) ?? fool;
  return { number: n, name: info.name, keywords: info.keywords, reading: READINGS[n] ?? "", path };
}

/** Name, keywords and the site's one-line reading for an arcana number (22 = The Fool). */
export function arcana(n: number): { name: string; keywords: string; reading: string } {
  const card = cardOf(n, "");
  return { name: card.name, keywords: card.keywords, reading: card.reading };
}

/** Method A: month, day and the last two digits of the year added as one sum, reduced into 1–22. */
export function methodA({ y, m, d }: ParsedDate): BirthCard {
  let sum = m + d + (y % 100);
  let path = `${pad2(m)}+${pad2(d)}+${pad2(y % 100)}=${sum}`;
  let n = sum;
  while (n > 22) {
    const s = digitSum(n);
    path += `, ${digitsPath(n)}=${s}`;
    n = s;
  }
  return cardOf(n === 0 ? 22 : n, path);
}

/** Method B: month+day reduced first, the year on its own, then the two added and reduced. */
export function methodB({ y, m, d }: ParsedDate): BirthCard {
  let part = m + d;
  let partPath = `${m}+${d}=${part}`;
  while (part > 22) {
    const s = digitSum(part);
    partPath += `, ${digitsPath(part)}=${s}`;
    part = s;
  }
  let year = String(y).split("").reduce((s, ch) => s + Number(ch), 0);
  let yearPath = `${String(y).split("").join("+")}=${year}`;
  while (year > 22) {
    const s = digitSum(year);
    yearPath += `, ${digitsPath(year)}=${s}`;
    year = s;
  }
  const total = part + year;
  let totalPath = `${part}+${year}=${total}`;
  let n = total;
  while (n > 22) {
    const s = digitSum(n);
    totalPath += `, ${digitsPath(n)}=${s}`;
    n = s;
  }
  return cardOf(n === 0 ? 22 : n, `${partPath}; ${yearPath}; ${totalPath}`);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Both methods for one birth date, or null when the date cannot be read. */
export function computeBirthCards(input: string): BirthCardPair | null {
  const date = parseBirthDate(input);
  if (!date) return null;
  const a = methodA(date);
  const b = methodB(date);
  return { dateEcho: `Born ${date.d} ${MONTHS[date.m - 1]} ${date.y}`, a, b, agree: a.number === b.number };
}

/**
 * A real split, computed by this engine at build time, for the one-line note
 * that explains when the methods part ways (they agree on many dates).
 */
export const SPLIT_EXAMPLE: string = (() => {
  const pair = computeBirthCards("1999-12-31");
  return pair
    ? `They split on some dates — for example 1999-12-31 reads ${pair.a.number} ${pair.a.name} under Method A and ${pair.b.number} ${pair.b.name} under Method B.`
    : "";
})();

/** The worked example shown below the tool: a real date and its real result. */
export const SAMPLE_DATE = "1991-12-31";
export const SAMPLE_PAIR: BirthCardPair | null = computeBirthCards(SAMPLE_DATE);
