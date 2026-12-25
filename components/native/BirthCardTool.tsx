"use client";

// The birth card calculator: the site's one tool. Runs entirely in the browser
// (lib/birth-cards.ts, no network). The DOM contract lives in the tool spec:
// root section data-capability="birth-card-pair" data-operation="tool-spec"
// data-state, three wells data-tool-input="month|day|year", button.ss-primary
// data-jtbd-action, output #out data-tool-output. The primary button keeps one
// shape and hue through its states: not ready = aria-disabled with a label
// naming what is missing; ready = the verb; the result lands directly below.
// Errors are shown under their own field, never in a distant notice.
import { useRef, useState } from "react";
import {
  computeBirthCards,
  SAMPLE_DATE,
  SAMPLE_PAIR,
  SPLIT_EXAMPLE,
  type BirthCard,
  type BirthCardPair,
} from "@/lib/birth-cards";
import { track } from "@/lib/shipsite-events";
import { ResultActions } from "@/components/native/ResultActions";
import type { UiStrings } from "@/lib/ui-strings";

function MethodCard({
  tag,
  desc,
  card,
  strings,
  compact = false,
}: {
  tag: string;
  desc: string;
  card: BirthCard;
  strings: UiStrings;
  /** The worked example's cards: name and checkable path only, no keywords or reading. */
  compact?: boolean;
}) {
  return (
    <div className="ss-proof">
      <p className="ss-proof-tag">{tag}</p>
      <p className="ss-proof-line">
        <span className="ss-proof-number">{card.number}</span>
        <strong className="ss-proof-name">{card.name}</strong>
      </p>
      {!compact && card.keywords ? <p className="ss-proof-keywords">{card.keywords}</p> : null}
      {!compact && card.reading ? <p className="ss-proof-reading">{card.reading}</p> : null}
      {desc ? <p className="ss-proof-desc">{desc}</p> : null}
      <p className="ss-proof-path">
        <span className="ss-proof-path-label">{strings.pathLabel}</span>{" "}
        <code className="ss-proof-path-steps">{card.path}</code>
      </p>
    </div>
  );
}

type Fields = { month: string; day: string; year: string };
type FieldErrors = { month: string | null; day: string | null; year: string | null };

const EMPTY_ERRORS: FieldErrors = { month: null, day: null, year: null };

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/** Per-field validation; the calendar check only runs once month and year read. */
function validate(fields: Fields, strings: UiStrings, minYear: number): FieldErrors {
  const errors: FieldErrors = { ...EMPTY_ERRORS };
  const m = Number(fields.month.trim());
  const d = Number(fields.day.trim());
  const year = fields.year.trim();
  if (!/^\d{1,2}$/.test(fields.month.trim()) || m < 1 || m > 12) errors.month = strings.errMonth;
  if (!/^\d{1,2}$/.test(fields.day.trim()) || d < 1 || d > 31) errors.day = strings.errDay;
  if (!/^\d{4}$/.test(year)) errors.year = strings.errYear;
  if (!errors.year && Number(year) < minYear) errors.year = strings.errYearMatrix;
  if (!errors.month && !errors.year && !errors.day) {
    const probe = new Date(Date.UTC(Number(year), m - 1, d));
    if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) errors.day = strings.errDayInMonth;
  }
  return errors;
}

export function BirthCardTool({ strings }: { strings: UiStrings }) {
  const [fields, setFields] = useState<Fields>({ month: "12", day: "31", year: "1991" });
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [phase, setPhase] = useState<"idle" | "error" | "success">("idle");
  const [reason, setReason] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<FieldErrors>(EMPTY_ERRORS);
  const [result, setResult] = useState<BirthCardPair | null>(null);
  const [runs, setRuns] = useState(0);
  const monthRef = useRef<HTMLInputElement>(null);
  // Not-ready means the visitor has not given all three parts yet. Once all
  // three fields are filled the button is live: pressing it with an invalid
  // value answers with the per-field error instead of refusing the press.
  const hasEmpty = !fields.month.trim() || !fields.day.trim() || !fields.year.trim();
  const ready = !hasEmpty;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(fields, strings, 1);
    setErrors(found);
    if (found.month || found.day || found.year) {
      setPhase("error");
      setReason(found.month ? "bad_month" : found.day ? "bad_day" : "bad_year");
      track("task_error", { reason: found.month ? "bad_month" : found.day ? "bad_day" : "bad_year" });
      (monthRef.current?.form?.querySelector<HTMLElement>("[aria-invalid='true']") ?? monthRef.current)?.focus();
      return;
    }
    const iso = `${fields.year.trim()}-${pad2(Number(fields.month))}-${pad2(Number(fields.day))}`;
    const pair = computeBirthCards(iso);
    if (!pair) {
      setPhase("error");
      setReason("bad_date");
      track("task_error", { reason: "bad_date" });
      return;
    }
    track("task_start", runs > 0 ? { retry: true } : {});
    setRuns((n) => n + 1);
    setResult(pair);
    setPhase("success");
    track("task_complete");
  }

  function setField(part: keyof Fields, value: string) {
    setFields((prev) => ({ ...prev, [part]: value.replace(/\D/g, "") }));
    setErrors((prev) => ({ ...prev, [part]: null }));
    if (phase === "error") {
      setPhase("idle");
      setReason(undefined);
    }
  }

  const wells: Array<{ id: string; part: keyof Fields; label: string; placeholder: string; max: number; autoComplete: string }> = [
    { id: "bd-month", part: "month", label: strings.monthLabel, placeholder: strings.monthPlaceholder, max: 2, autoComplete: "bday-month" },
    { id: "bd-day", part: "day", label: strings.dayLabel, placeholder: strings.dayPlaceholder, max: 2, autoComplete: "bday-day" },
    { id: "bd-year", part: "year", label: strings.yearLabel, placeholder: strings.yearPlaceholder, max: 4, autoComplete: "bday-year" },
  ];

  return (
    <>
    <section
      id="tool"
      className="ss-tool"
      data-capability="birth-card-pair"
      data-operation="tool-spec"
      data-state={phase}
      data-task-reason={phase === "error" ? reason : undefined}
      aria-label={strings.toolAria}
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="ss-wells">
          {wells.map((well) => (
            <div className="ss-field ss-well" key={well.id}>
              <label className="ss-field-label" htmlFor={well.id}>{well.label}</label>
              <input
                ref={well.part === "month" ? monthRef : undefined}
                className="ss-field-control"
                id={well.id}
                data-tool-input={well.part}
                name={well.part}
                type="text"
                inputMode="numeric"
                maxLength={well.max}
                autoComplete={well.autoComplete}
                placeholder={well.placeholder}
                value={fields[well.part]}
                aria-invalid={errors[well.part] ? true : undefined}
                aria-describedby={errors[well.part] ? `${well.id}-error` : undefined}
                onChange={(event) => setField(well.part, event.target.value)}
              />
              {errors[well.part] ? (
                <p className="ss-field-error" id={`${well.id}-error`}>{errors[well.part]}</p>
              ) : null}
            </div>
          ))}
        </div>
        <p className="ss-field-value">{strings.wellsHint}</p>
        <details className="ss-tool-more">
          <summary>{strings.moreOptions}</summary>
          <div className="ss-fields" data-columns="2">
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="opt-name">{strings.nameLabel}</label>
              <input
                className="ss-field-control"
                id="opt-name"
                data-tool-input="name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="opt-place">{strings.placeLabel}</label>
              <input
                className="ss-field-control"
                id="opt-place"
                data-tool-input="place"
                name="place"
                type="text"
                value={place}
                onChange={(event) => setPlace(event.target.value)}
              />
            </div>
          </div>
        </details>
        <div className="ss-action capability-actions">
          <button
            className="ss-primary primary"
            id="btn"
            type="submit"
            data-tool-action="run"
            data-jtbd-action="reveal-birth-cards"
            aria-disabled={!ready || undefined}
          >
            {ready ? strings.primaryReady : strings.primaryNotReady}
          </button>
          {!ready && (
            <p className="ss-hint">{strings.notReadyHint}</p>
          )}
        </div>
        <div className="ss-proofs" id="out" data-tool-output aria-live="polite">
          {phase === "error" ? (
            <div className="ss-tool-error" role="status">
              {(Object.values(errors).filter(Boolean) as string[]).map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          ) : result ? (
            <>
              <p className="ss-date-echo">{result.dateEcho}</p>
              <div className="ss-proof-grid">
                <MethodCard tag={strings.methodATag} desc={strings.methodADesc} card={result.a} strings={strings} />
                <MethodCard tag={strings.methodBTag} desc={strings.methodBDesc} card={result.b} strings={strings} />
              </div>
              <p className="ss-why">{strings.whyBothMethods}</p>
              <p className="ss-agree">
                {result.agree ? strings.methodsAgree : strings.methodsSplit} {SPLIT_EXAMPLE}
              </p>
              <p className="ss-deck-note">{strings.deckNote}</p>
              <ResultActions
                text={`${result.dateEcho}. ${strings.whyBothMethods} ${result.agree ? strings.methodsAgree : strings.methodsSplit} ${SPLIT_EXAMPLE}`}
              />
            </>
          ) : null}
        </div>
      </form>
    </section>
      {SAMPLE_PAIR ? (
        <aside className="ss-sample" data-shipsite-sample>
          <p className="ss-sample-tag">{strings.sampleTag}</p>
          <h3 className="ss-sample-title">{strings.sampleTitle}</h3>
          <p className="ss-sample-intro">{strings.sampleIntro}</p>
          <div className="ss-proof-grid ss-proof-grid-sample">
            <MethodCard tag={strings.methodATag} desc="" card={SAMPLE_PAIR.a} strings={strings} compact />
            <MethodCard tag={strings.methodBTag} desc="" card={SAMPLE_PAIR.b} strings={strings} compact />
          </div>
          <button
            type="button"
            className="ss-quiet-link ss-sample-run"
            data-shipsite-example
            onClick={() => {
              const [sy, sm, sd] = SAMPLE_DATE.split("-");
              setFields({ month: String(Number(sm)), day: String(Number(sd)), year: sy });
              setErrors(EMPTY_ERRORS);
              setPhase("idle");
              monthRef.current?.focus();
            }}
          >
            {strings.trySample}
          </button>
          <p className="ss-sample-credit" data-shipsite-example-credit>{strings.sampleCredit}</p>
        </aside>
      ) : null}
    </>
  );
}
