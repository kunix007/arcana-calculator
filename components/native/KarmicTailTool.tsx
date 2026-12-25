"use client";

// The karmic tail calculator: one birth date in, the three tail positions out.
// Each number is shown with the arithmetic that made it, so every step of the
// reduction can be checked by hand. Runs entirely in the browser.
import { useRef, useState } from "react";
import { destinyMatrixFor, sumPath } from "@/lib/destiny-matrix";
import type { DestinyMatrix } from "@/lib/destiny-matrix";
import { arcana } from "@/lib/birth-cards";
import type { UiStrings } from "@/lib/ui-strings";
import { ResultActions } from "@/components/native/ResultActions";

type Fields = { month: string; day: string; year: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Phase = "idle" | "result" | "error";

const PREFILL: Fields = { month: "12", day: "31", year: "1991" };
const SAMPLE_DATE = "1995-07-14"; // tail 18-9-9

function validateFields(fields: Fields, strings: UiStrings): Errors {
  const errors: Errors = {};
  const month = Number(fields.month);
  const day = Number(fields.day);
  if (!fields.month.trim() || !Number.isInteger(month) || month < 1 || month > 12) {
    errors.month = strings.errMonth;
  }
  if (!fields.day.trim() || !Number.isInteger(day) || day < 1 || day > 31) {
    errors.day = strings.errDay;
  } else if (Number.isInteger(month) && month >= 1 && month <= 12) {
    const daysInMonth = new Date(Date.UTC(Number(fields.year), month, 0)).getUTCDate();
    if (day > daysInMonth) errors.day = strings.errDayInMonth;
  }
  if (!/^\d{4}$/.test(fields.year.trim())) errors.year = strings.errYear;
  else if (Number(fields.year) < 1900) errors.year = strings.errYearMatrix;
  return errors;
}

function TailCard({
  tag,
  n,
  path,
  strings,
}: {
  tag: string;
  n: number;
  path: string;
  strings: UiStrings;
}) {
  const card = arcana(n);
  return (
    <div className="ss-proof">
      <p className="ss-proof-tag">{tag}</p>
      <p className="ss-proof-number">{n}</p>
      <p className="ss-proof-name">{card.name}</p>
      <p className="ss-proof-keywords">{card.keywords}</p>
      <div className="ss-proof-path">
        <p className="ss-proof-path-label">{strings.pathLabel}</p>
        <p className="ss-proof-path-steps">{path}</p>
      </div>
    </div>
  );
}

const SAMPLE = destinyMatrixFor({ y: 1995, m: 7, d: 14 });

export function KarmicTailTool({ strings }: { strings: UiStrings }) {
  const [fields, setFields] = useState<Fields>(PREFILL);
  const [errors, setErrors] = useState<Errors>({});
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<DestinyMatrix | null>(null);
  const outRef = useRef<HTMLDivElement | null>(null);

  const ready =
    /^\d{1,2}$/.test(fields.month.trim()) &&
    /^\d{1,2}$/.test(fields.day.trim()) &&
    /^\d{4}$/.test(fields.year.trim());

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = validateFields(fields, strings);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setPhase("error");
      setResult(null);
      return;
    }
    const matrix = destinyMatrixFor({ y: Number(fields.year), m: Number(fields.month), d: Number(fields.day) });
    if (!matrix) {
      setErrors({ year: strings.errYearMatrix });
      setPhase("error");
      setResult(null);
      return;
    }
    setResult(matrix);
    setPhase("result");
    outRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const setField = (key: keyof Fields) => (value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
  };

  const monthNames = strings.monthNames;
  const dateEcho = result ? `${result.date.d} ${monthNames[result.date.m - 1]} ${result.date.y}` : "";
  const sample = SAMPLE;

  return (
    <>
    <section
      id="tool"
      className="ss-tool"
      data-capability="karmic-tail"
      data-operation="karmic.tail"
      data-state={phase === "error" ? "error" : result ? "success" : "idle"}
      data-task-reason={phase === "error" ? "invalid-date" : undefined}
      aria-label={strings.tailAria}
    >
      <form className="ss-tool-body" onSubmit={submit} noValidate>
        <div className="ss-wells">
          <div className="ss-field">
            <label className="ss-field-label" htmlFor="kt-month">
              {strings.monthLabel}
            </label>
            <input
              className="ss-field-control"
              id="kt-month"
              data-tool-input="month"
              name="month"
              type="number"
              inputMode="numeric"
              min={1}
              max={12}
              placeholder={strings.monthPlaceholder}
              value={fields.month}
              aria-invalid={errors.month ? true : undefined}
              aria-describedby={errors.month ? "kt-month-error" : undefined}
              onChange={(event) => setField("month")(event.target.value)}
            />
            {errors.month ? (
              <p className="ss-hint" id="kt-month-error" data-error>
                {errors.month}
              </p>
            ) : null}
          </div>
          <div className="ss-field">
            <label className="ss-field-label" htmlFor="kt-day">
              {strings.dayLabel}
            </label>
            <input
              className="ss-field-control"
              id="kt-day"
              data-tool-input="day"
              name="day"
              type="number"
              inputMode="numeric"
              min={1}
              max={31}
              placeholder={strings.dayPlaceholder}
              value={fields.day}
              aria-invalid={errors.day ? true : undefined}
              aria-describedby={errors.day ? "kt-day-error" : undefined}
              onChange={(event) => setField("day")(event.target.value)}
            />
            {errors.day ? (
              <p className="ss-hint" id="kt-day-error" data-error>
                {errors.day}
              </p>
            ) : null}
          </div>
          <div className="ss-field">
            <label className="ss-field-label" htmlFor="kt-year">
              {strings.yearLabel}
            </label>
            <input
              className="ss-field-control"
              id="kt-year"
              data-tool-input="year"
              name="year"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              placeholder={strings.yearPlaceholder}
              value={fields.year}
              aria-invalid={errors.year ? true : undefined}
              aria-describedby={errors.year ? "kt-year-error" : undefined}
              onChange={(event) => setField("year")(event.target.value)}
            />
            {errors.year ? (
              <p className="ss-hint" id="kt-year-error" data-error>
                {errors.year}
              </p>
            ) : null}
          </div>
        </div>
        <div className="ss-action capability-actions">
          <button
            className="ss-primary primary"
            id="btn"
            type="submit"
            data-tool-action="run"
            data-jtbd-action="find-karmic-tail"
            aria-disabled={!ready || undefined}
          >
            {ready ? strings.tailReady : strings.primaryNotReady}
          </button>
          {!ready && <p className="ss-hint">{strings.notReadyHint}</p>}
        </div>
        <div className="ss-proofs" id="out" data-tool-output aria-live="polite" ref={outRef}>
          {phase === "error" ? (
            <div className="ss-tool-error" role="status">
              <p className="ss-tool-error-title">{strings.errorHeading}</p>
              {(Object.values(errors).filter(Boolean) as string[]).map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          ) : result ? (
            <>
              <p className="ss-date-echo">
                {strings.tailDatePrefix} {dateEcho}
              </p>
              <p className="ss-chart-intro">{strings.tailResultIntro}</p>
              <div className="ss-proof-grid">
                <TailCard tag={strings.tailNearLabel} n={result.tail[0]} path={sumPath(result.points.D, result.points.E)} strings={strings} />
                <TailCard tag={strings.tailMidLabel} n={result.tail[1]} path={sumPath(result.points.D, result.tail[0])} strings={strings} />
                <TailCard tag={strings.tailBaseLabel} n={result.tail[2]} path={sumPath(result.points.A, result.points.B, result.points.C)} strings={strings} />
              </div>
              <ResultActions
                text={`${strings.tailDatePrefix} ${dateEcho}. ${strings.tailResultIntro} ${result.tail.join("-")}`}
              />
            </>
          ) : null}
        </div>
      </form>
    </section>
      {sample ? (
        <aside className="ss-sample" data-shipsite-sample>
          <p className="ss-sample-tag">{strings.sampleTag}</p>
          <h3 className="ss-sample-title">Born 14 July 1995</h3>
          <p className="ss-sample-intro">
            A real calculation from this page's engine: the tail lands on
            {" "}{sample.tail[0]} {arcana(sample.tail[0]).name}, {sample.tail[1]} {arcana(sample.tail[1]).name} and
            {" "}{sample.tail[2]} {arcana(sample.tail[2]).name}.
          </p>
          <button
            type="button"
            className="ss-quiet-link ss-sample-run"
            data-shipsite-example
            onClick={() => {
              const [sy, sm, sd] = SAMPLE_DATE.split("-");
              setFields({ month: String(Number(sm)), day: String(Number(sd)), year: sy });
              setErrors({});
              setPhase("idle");
              setResult(null);
              document.getElementById("kt-month")?.focus();
            }}
          >
            {strings.trySample}
          </button>
          <p className="ss-sample-credit" data-shipsite-example-credit>
            {strings.sampleCredit}
          </p>
        </aside>
      ) : null}
    </>
  );
}

export default KarmicTailTool;
