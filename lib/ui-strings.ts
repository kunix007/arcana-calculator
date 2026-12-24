// Every word the site's own code writes for a visitor, by key. Pages pass
// uiStringsFor(language) into client tools as props; a client component never
// imports lib/site-config.

export type UiStrings = {
  // Chrome
  menu: string;
  skipToContent: string;
  // Shared fields, hints and errors (all four calculators)
  monthLabel: string;
  dayLabel: string;
  yearLabel: string;
  monthPlaceholder: string;
  dayPlaceholder: string;
  yearPlaceholder: string;
  monthNames: string[];
  wellsHint: string;
  errMonth: string;
  errDay: string;
  errDayInMonth: string;
  errYear: string;
  errYearMatrix: string;
  notReadyHint: string;
  errorHeading: string;
  moreOptions: string;
  nameLabel: string;
  namePlaceholder: string;
  placeLabel: string;
  placePlaceholder: string;
  // Birth card tool
  toolAria: string;
  primaryNotReady: string;
  primaryReady: string;
  resultHeading: string;
  methodATag: string;
  methodBTag: string;
  methodADesc: string;
  methodBDesc: string;
  pathLabel: string;
  whyBothMethods: string;
  methodsAgree: string;
  methodsSplit: string;
  deckNote: string;
  // Worked example below the tool
  sampleTag: string;
  sampleTitle: string;
  sampleIntro: string;
  trySample: string;
  sampleCredit: string;
  // Destiny matrix tool
  matrixAria: string;
  matrixReady: string;
  matrixResultHeading: string;
  matrixDatePrefix: string;
  matrixChartLabel: string;
  matrixResultIntro: string;
  matrixLinesHeading: string;
  matrixPositionsHeading: string;
  lineTail: string;
  lineTalent: string;
  lineLove: string;
  lineMoney: string;
  linePurpose: string;
  // Chart positions
  rowDay: string;
  rowMonthC: string;
  rowYearC: string;
  rowSumC: string;
  rowCentre: string;
  rowSpiritual: string;
  rowPlanetary: string;
  rowDiagFL: string;
  rowDiagTR: string;
  rowDiagBR: string;
  rowDiagBL: string;
  rowInnerFL: string;
  rowInnerTR: string;
  rowInnerBR: string;
  rowInnerBL: string;
  rowDayNear: string;
  rowDayFar: string;
  rowDayInner: string;
  rowMonthNear: string;
  rowMonthFar: string;
  rowMonthInner: string;
  rowYearNear: string;
  rowYearFar: string;
  rowYearInner: string;
  rowSumNear: string;
  rowSumFar: string;
  rowSumInner: string;
  rowDiagFarFL: string;
  rowDiagFarTR: string;
  rowDiagFarBR: string;
  rowDiagFarBL: string;
  rowLovePoint: string;
  rowBridgePoint: string;
  rowMoneyPoint: string;
  purposeSky: string;
  purposeEarth: string;
  purposePersonal: string;
  purposeSocial: string;
  purposePlanetary: string;
  matrixClosingTitle: string;
  matrixClosingLine: string;
  // Karmic tail tool
  tailAria: string;
  tailReady: string;
  tailResultHeading: string;
  tailDatePrefix: string;
  tailResultIntro: string;
  tailNearLabel: string;
  tailMidLabel: string;
  tailBaseLabel: string;
  tailClosingTitle: string;
  tailClosingLine: string;
  // Compatibility tool
  compAria: string;
  partnerALabel: string;
  partnerBLabel: string;
  compReady: string;
  compResultHeading: string;
  sharedIntro: string;
  partnerACol: string;
  partnerBCol: string;
  togetherCol: string;
  compClosingTitle: string;
  compClosingLine: string;
  // Contact form
  contactIntro: string;
  contactBackText: string;
  contactBackAction: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  contactSubmit: string;
  contactSending: string;
  contactIdle: string;
  contactOk: string;
  contactBadEmail: string;
  contactMissingMessage: string;
  contactError: string;
};

const en: UiStrings = {
  menu: "Menu",
  skipToContent: "Skip to content",

  monthLabel: "Month",
  dayLabel: "Day",
  yearLabel: "Year",
  monthPlaceholder: "MM",
  dayPlaceholder: "DD",
  yearPlaceholder: "YYYY",
  monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  wellsHint: "Three numbers: month, day, year — 31 December 1991 is 12, 31, 1991.",
  errMonth: "Enter a month from 1 to 12",
  errDay: "Enter a day from 1 to 31",
  errDayInMonth: "That day does not exist in this month.",
  errYear: "Enter a four-digit year, for example 1991",
  errYearMatrix: "The matrix convention starts at 1900 — use a year from 1900 on",
  notReadyHint: "Add the day, month and year, then press.",
  errorHeading: "Fix these to continue",
  moreOptions: "More options",
  nameLabel: "Name (optional)",
  namePlaceholder: "e.g. Rosa",
  placeLabel: "Place (optional)",
  placePlaceholder: "e.g. Lisbon",

  toolAria: "Birth card calculator",
  primaryNotReady: "Add a birth date",
  primaryReady: "Show my cards",
  resultHeading: "Your birth cards",
  methodATag: "Method A — single sum",
  methodBTag: "Method B — part sums",
  methodADesc: "The month, day and the last two digits of the year are added as one sum, then reduced into the range 1–22.",
  methodBDesc: "The month plus day is reduced first, and the year is reduced on its own, before the two are added.",
  pathLabel: "The arithmetic",
  whyBothMethods: "The two methods answer different questions: one reads the whole date as a single sum, the other reads month and day apart from the year. Seeing both tells you which reading fits.",
  methodsAgree: "Both methods land on the same card here.",
  methodsSplit: "The two methods split here — different arithmetic, not different truths: read them as two sides of one theme.",
  deckNote: "This calculator numbers the deck 1 to 22; when the arithmetic finishes at 22 it shows The Fool, numbered 0 in most decks.",
  sampleTag: "Worked example",
  sampleTitle: "Born 31 December 1991",
  sampleIntro: "A real calculation from this page's engine: Method A lands on Strength, Method B on The Hermit — the two split on this date.",
  trySample: "Run this example",
  sampleCredit: "Worked example computed on this page by Arcana Calculator's own engine; no outside material is loaded for it.",

  matrixAria: "Destiny matrix calculator",
  matrixReady: "Build my chart",
  matrixResultHeading: "Your chart",
  matrixDatePrefix: "Chart for",
  matrixChartLabel: "Destiny matrix chart for",
  matrixResultIntro: "The octagram draws every position with its arcana number; the list below names each one with what its card reads as.",
  matrixLinesHeading: "Your main lines",
  matrixPositionsHeading: "Every position in the chart",
  lineTail: "Karmic tail",
  lineTalent: "Talent line",
  lineLove: "Love line",
  lineMoney: "Money line",
  linePurpose: "Life purpose",
  rowDay: "Day corner",
  rowMonthC: "Month corner",
  rowYearC: "Year corner",
  rowSumC: "Sum corner",
  rowCentre: "Centre — comfort zone",
  rowSpiritual: "Spiritual centre",
  rowPlanetary: "Planetary centre",
  rowDiagFL: "Diagonal — top left",
  rowDiagTR: "Diagonal — top right",
  rowDiagBR: "Diagonal — bottom right",
  rowDiagBL: "Diagonal — bottom left",
  rowInnerFL: "Inner square — top left",
  rowInnerTR: "Inner square — top right",
  rowInnerBR: "Inner square — bottom right",
  rowInnerBL: "Inner square — bottom left",
  rowDayNear: "Day corner ray — near",
  rowDayFar: "Day corner ray — far",
  rowDayInner: "Day corner ray — inner",
  rowMonthNear: "Month corner ray — near",
  rowMonthFar: "Month corner ray — far",
  rowMonthInner: "Month corner ray — inner",
  rowYearNear: "Year corner ray — near",
  rowYearFar: "Year corner ray — far",
  rowYearInner: "Year corner ray — inner",
  rowSumNear: "Sum corner ray — near",
  rowSumFar: "Sum corner ray — far",
  rowSumInner: "Sum corner ray — inner",
  rowDiagFarFL: "Diagonal ray — top left, outer",
  rowDiagFarTR: "Diagonal ray — top right, outer",
  rowDiagFarBR: "Diagonal ray — bottom right, outer",
  rowDiagFarBL: "Diagonal ray — bottom left, outer",
  rowLovePoint: "Love line point",
  rowBridgePoint: "Shared point",
  rowMoneyPoint: "Money line point",
  purposeSky: "Sky line",
  purposeEarth: "Earth line",
  purposePersonal: "Personal purpose",
  purposeSocial: "Social purpose",
  purposePlanetary: "Planetary purpose",
  matrixClosingTitle: "The chart follows the date",
  matrixClosingLine: "Change the numbers and the octagram, its lines and its meanings all recompute from the same reduction rule — no page reload, no second tool.",

  tailAria: "Karmic tail calculator",
  tailReady: "Find my karmic tail",
  tailResultHeading: "Your karmic tail",
  tailDatePrefix: "Karmic tail for",
  tailResultIntro: "Read from the base corner inward — each number shows the arithmetic that made it, so you can check every step.",
  tailNearLabel: "Closest to the centre",
  tailMidLabel: "Middle of the tail",
  tailBaseLabel: "The base corner",
  tailClosingTitle: "Three numbers behind you",
  tailClosingLine: "Try another birth date to see the tail's three positions move; the arithmetic beside each number always shows exactly how it was made.",

  compAria: "Destiny matrix compatibility calculator",
  partnerALabel: "First birth date",
  partnerBLabel: "Second birth date",
  compReady: "Compare our dates",
  compResultHeading: "Your shared chart",
  sharedIntro: "The shared chart reduces the two dates position by position, then reads the same lines on one combined set of corners.",
  partnerACol: "First date",
  partnerBCol: "Second date",
  togetherCol: "Together",
  compClosingTitle: "Two dates, one shared chart",
  compClosingLine: "Compare a partner, a friend or a working relationship: both columns and the shared lines recompute from the same rule.",

  contactIntro: "Fields marked with * are needed; the rest is optional.",
  contactBackText: "Looking for the calculator instead?",
  contactBackAction: "Open Arcana Calculator",
  emailLabel: "Your email",
  emailPlaceholder: "you@example.com",
  messageLabel: "Message",
  messagePlaceholder: "What you were doing, what you expected, and what you saw instead.",
  contactSubmit: "Send the message",
  contactSending: "Sending…",
  contactIdle: "Your message and reply address are kept only to answer you.",
  contactOk: "Thanks — your message is stored and will be answered by email.",
  contactBadEmail: "That reply address cannot be read. Check it and send again.",
  contactMissingMessage: "Write a few words in the message before sending.",
  contactError: "That could not be sent just now. Try again in a moment.",
};

/** The site's languages; only English is published today. */
const TABLE: Record<string, UiStrings> = { en };

export function uiStringsFor(language?: string): UiStrings {
  return TABLE[String(language ?? "en").toLowerCase().split("-")[0]] ?? TABLE.en!;
}

export default uiStringsFor;
