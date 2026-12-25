"use client";

// The destiny matrix compatibility calculator: two birth dates in, each
// partner's core positions side by side, then the shared chart computed by
// reducing the two charts position by position. Runs entirely in the browser;
// neither date is ever sent.
import { useRef, useState } from "react";
import { coupleMatrixFor, destinyMatrixFor } from "@/lib/destiny-matrix";
import type { DestinyMatrix, CoupleMatrix } from "@/lib/destiny-matrix";
import { arcana } from "@/lib/birth-cards";
import type { UiStrings } from "@/lib/ui-strings";
import { ResultActions } from "@/components/native/ResultActions";

type Fields = { month: string; day: string; year: string };
type Errors = Partial<Record<string, string>>;
type Phase = "idle" | "result" | "error";

const PREFILL_A: Fields = { month: "12", day: "31", year: "1991" };
const PREFILL_B: Fields = { month: "3", day: "14", year: "1990" };
const SAMPLE_A = { y: 1964, m: 12, d: 22 };
const SAMPLE_B = { y: 1983, m: 4, d: 5 };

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

function DateGroup({
  idBase,
  legend,
  fields,
  errors,
  strings,
  onChange,
}: {
  idBase: string;
  legend: string;
  fields: Fields;
  errors: Errors;
  strings: UiStrings;
  onChange: (key: keyof Fields, value: string) => void;
}) {
  const specs: Array<{ key: keyof Fields; label: string; placeholder: string; min: number; max: number }> = [
    { key: "month", label: strings.monthLabel, placeholder: strings.monthPlaceholder, min: 1, max: 12 },
    { key: "day", label: strings.dayLabel, placeholder: strings.dayPlaceholder, min: 1, max: 31 },
    { key: "year", label: strings.yearLabel, placeholder: strings.yearPlaceholder, min: 1900, max: 2100 },
  ];
  return (
    <fieldset className="ss-date-group">
      <legend className="ss-date-group-legend">{legend}</legend>
      <div className="ss-wells">
        {specs.map((spec) => {
          const id = `${idBase}-${spec.key}`;
          const error = errors[`${idBase}-${spec.key}`];
          return (
            <div className="ss-field" key={spec.key}>
              <label className="ss-field-label" htmlFor={id}>
                {spec.label}
              </label>
              <input
                className="ss-field-control"
                id={id}
                data-tool-input={`${spec.key}-${idBase}`}
                name={`${idBase}-${spec.key}`}
                type="number"
                inputMode="numeric"
                min={spec.min}
                max={spec.max}
                placeholder={spec.placeholder}
                value={fields[spec.key]}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => onChange(spec.key, event.target.value)}
              />
              {error ? (
                <p className="ss-hint" id={`${id}-error`} data-error>
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function valueName(n: number): string {
  return `${n} ${arcana(n).name}`;
}

type CompareRow = { label: string; a: string; b: string; c: string };

function CompareTable({ strings, a, b, together }: { strings: UiStrings; a: DestinyMatrix; b: DestinyMatrix; together: CoupleMatrix }) {
  const rows: CompareRow[] = [
    { label: strings.rowDay, a: valueName(a.points.A), b: valueName(b.points.A), c: valueName(together.points.A) },
    { label: strings.rowMonthC, a: valueName(a.points.B), b: valueName(b.points.B), c: valueName(together.points.B) },
    { label: strings.rowYearC, a: valueName(a.points.C), b: valueName(b.points.C), c: valueName(together.points.C) },
    { label: strings.rowSumC, a: valueName(a.points.D), b: valueName(b.points.D), c: valueName(together.points.D) },
    { label: strings.rowCentre, a: valueName(a.points.E), b: valueName(b.points.E), c: valueName(together.points.E) },
    {
      label: strings.lineTail,
      a: a.tail.join("-"),
      b: b.tail.join("-"),
      c: together.tailCode,
    },
    {
      label: strings.lineLove,
      a: a.loveLine.join("-"),
      b: b.loveLine.join("-"),
      c: together.loveLine.join("-"),
    },
    {
      label: strings.lineMoney,
      a: a.moneyLine.join("-"),
      b: b.moneyLine.join("-"),
      c: together.moneyLine.join("-"),
    },
  ];
  return (
    <div className="ss-scroll">
      <table className="ss-compat-table">
        <thead>
          <tr>
            <th scope="col">Position</th>
            <th scope="col">{strings.partnerACol}</th>
            <th scope="col">{strings.partnerBCol}</th>
            <th scope="col">{strings.togetherCol}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.a}</td>
              <td>{row.b}</td>
              <td className="ss-compat-together">{row.c}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SAMPLE_A_MATRIX = destinyMatrixFor(SAMPLE_A);
const SAMPLE_B_MATRIX = destinyMatrixFor(SAMPLE_B);
const SAMPLE_COUPLE = coupleMatrixFor(SAMPLE_A, SAMPLE_B);

export function CompatibilityTool({ strings }: { strings: UiStrings }) {
  const [fieldsA, setFieldsA] = useState<Fields>(PREFILL_A);
  const [fieldsB, setFieldsB] = useState<Fields>(PREFILL_B);
  const [errors, setErrors] = useState<Errors>({});
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<{ a: DestinyMatrix; b: DestinyMatrix; together: CoupleMatrix } | null>(null);
  const outRef = useRef<HTMLDivElement | null>(null);

  const readyA = /^\d{1,2}$/.test(fieldsA.month.trim()) && /^\d{1,2}$/.test(fieldsA.day.trim()) && /^\d{4}$/.test(fieldsA.year.trim());
  const readyB = /^\d{1,2}$/.test(fieldsB.month.trim()) && /^\d{1,2}$/.test(fieldsB.day.trim()) && /^\d{4}$/.test(fieldsB.year.trim());
  const ready = readyA && readyB;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const errorsA = validateFields(fieldsA, strings);
    const errorsB = validateFields(fieldsB, strings);
    const next: Errors = {};
    Object.entries(errorsA).forEach(([key, value]) => {
      if (value) next[`a-${key}`] = value;
    });
    Object.entries(errorsB).forEach(([key, value]) => {
      if (value) next[`b-${key}`] = value;
    });
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setPhase("error");
      setResult(null);
      return;
    }
    const a = destinyMatrixFor({ y: Number(fieldsA.year), m: Number(fieldsA.month), d: Number(fieldsA.day) });
    const b = destinyMatrixFor({ y: Number(fieldsB.year), m: Number(fieldsB.month), d: Number(fieldsB.day) });
    const together = a && b ? coupleMatrixFor({ y: Number(fieldsA.year), m: Number(fieldsA.month), d: Number(fieldsA.day) }, { y: Number(fieldsB.year), m: Number(fieldsB.month), d: Number(fieldsB.day) }) : null;
    if (!a || !b || !together) {
      setErrors({ "a-year": strings.errYearMatrix });
      setPhase("error");
      setResult(null);
      return;
    }
    setResult({ a, b, together });
    setPhase("result");
    outRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const monthNames = strings.monthNames;
  const echoA = result ? `${result.a.date.d} ${monthNames[result.a.date.m - 1]} ${result.a.date.y}` : "";
  const echoB = result ? `${result.b.date.d} ${monthNames[result.b.date.m - 1]} ${result.b.date.y}` : "";
  const sampleOk = SAMPLE_A_MATRIX && SAMPLE_B_MATRIX && SAMPLE_COUPLE;

  return (
    <>
    <section
      id="tool"
      className="ss-tool"
      data-capability="compatibility"
      data-operation="couple.chart"
      data-state={phase === "error" ? "error" : result ? "success" : "idle"}
      data-task-reason={phase === "error" ? "invalid-date" : undefined}
      aria-label={strings.compAria}
    >
      <form className="ss-tool-body" onSubmit={submit} noValidate>
        <DateGroup
          idBase="a"
          legend={strings.partnerALabel}
          fields={fieldsA}
          errors={errors}
          strings={strings}
          onChange={(key, value) => setFieldsA((current) => ({ ...current, [key]: value }))}
        />
        <DateGroup
          idBase="b"
          legend={strings.partnerBLabel}
          fields={fieldsB}
          errors={errors}
          strings={strings}
          onChange={(key, value) => setFieldsB((current) => ({ ...current, [key]: value }))}
        />
        <div className="ss-action capability-actions">
          <button
            className="ss-primary primary"
            id="btn"
            type="submit"
            data-tool-action="run"
            data-jtbd-action="compare-couple-chart"
            aria-disabled={!ready || undefined}
          >
            {ready ? strings.compReady : strings.primaryNotReady}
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
                {echoA} + {echoB}
              </p>
              <h3 className="ss-result-heading">{strings.compResultHeading}</h3>
              <p className="ss-chart-intro">{strings.sharedIntro}</p>
              <CompareTable strings={strings} a={result.a} b={result.b} together={result.together} />
              <p className="ss-tool-note">
                {strings.lineTail}: {result.together.tailCode}
              </p>
              <ResultActions
                text={`${echoA} + ${echoB}. ${strings.sharedIntro} ${strings.lineTail}: ${result.together.tailCode}`}
              />
            </>
          ) : null}
        </div>
      </form>
    </section>
      {sampleOk ? (
        <aside className="ss-sample" data-shipsite-sample>
          <p className="ss-sample-tag">{strings.sampleTag}</p>
          <h3 className="ss-sample-title">22 December 1964 + 5 April 1983</h3>
          <p className="ss-sample-intro">
            A real calculation from this page's engine: the shared karmic tail is
            {" "}{SAMPLE_COUPLE.tailCode}.
          </p>
          <button
            type="button"
            className="ss-quiet-link ss-sample-run"
            data-shipsite-example
            onClick={() => {
              setFieldsA({ month: String(SAMPLE_A.m), day: String(SAMPLE_A.d), year: String(SAMPLE_A.y) });
              setFieldsB({ month: String(SAMPLE_B.m), day: String(SAMPLE_B.d), year: String(SAMPLE_B.y) });
              setErrors({});
              setPhase("idle");
              setResult(null);
              document.getElementById("a-month")?.focus();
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

export default CompatibilityTool;
