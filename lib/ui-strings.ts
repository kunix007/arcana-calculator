// Every word the site's own code writes for a visitor, by key. Pages pass
// uiStringsFor(language) into client tools as props; a client component never
// imports lib/site-config.

export type UiStrings = {
  // Chrome
  menu: string;
  skipToContent: string;
  // Tool: labels, hints, errors, states
  toolAria: string;
  birthdateLabel: string;
  birthdatePlaceholder: string;
  birthdateHint: string;
  birthdateError: string;
  notReadyHint: string;
  moreOptions: string;
  nameLabel: string;
  namePlaceholder: string;
  placeLabel: string;
  placePlaceholder: string;
  primaryNotReady: string;
  primaryReady: string;
  // Tool: the result
  resultHeading: string;
  methodATag: string;
  methodBTag: string;
  methodADesc: string;
  methodBDesc: string;
  pathLabel: string;
  methodsAgree: string;
  methodsSplit: string;
  deckNote: string;
  // Tool: the worked example below the frame
  sampleTag: string;
  sampleTitle: string;
  sampleIntro: string;
  trySample: string;
  sampleCredit: string;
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
  toolAria: "Birth card calculator",
  birthdateLabel: "Birth date",
  birthdatePlaceholder: "YYYY-MM-DD",
  birthdateHint: "As YYYY-MM-DD — 15 July 1990 is 1990-07-15.",
  birthdateError: "That date cannot be read. Put it as YYYY-MM-DD, like 1990-07-15.",
  notReadyHint: "Pick the day, month and year, then press.",
  moreOptions: "More options",
  nameLabel: "Name (optional)",
  namePlaceholder: "e.g. Rosa",
  placeLabel: "Place (optional)",
  placePlaceholder: "e.g. Lisbon",
  primaryNotReady: "Add a birth date",
  primaryReady: "Show my cards",
  resultHeading: "Your birth cards",
  methodATag: "Method A — all digits",
  methodBTag: "Method B — part sums",
  methodADesc: "Every digit of the date is added together, then reduced into the range 1–22.",
  methodBDesc: "The month plus day is reduced first, and the year is reduced on its own, before the two are added.",
  pathLabel: "The arithmetic",
  methodsAgree: "Both methods land on the same card here.",
  methodsSplit: "The two methods split here — different arithmetic, not different truths: read them as two sides of one theme.",
  deckNote: "This calculator numbers the deck 1 to 22; when the arithmetic finishes at 22 it shows The Fool, numbered 0 in most decks.",
  sampleTag: "Worked example",
  sampleTitle: "Born 31 December 1991",
  sampleIntro: "A real calculation from this page's engine: both methods land on The Hermit for this date.",
  trySample: "Run this example",
  sampleCredit: "Worked example computed on this page by Arcana Calculator's own engine; no outside material is loaded for it.",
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
