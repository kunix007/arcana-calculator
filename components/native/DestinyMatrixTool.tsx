"use client";

// The destiny matrix calculator: one birth date in, the full 22-position
// octagram out. The chart is drawn in SVG from the engine's own points — the
// same numbers the table below it lists — so a visitor can check the drawing
// against the arithmetic. Runs entirely in the browser; the date is never sent.
import { useRef, useState } from "react";
import { destinyMatrixFor, sumPath } from "@/lib/destiny-matrix";
import type { DestinyMatrix, MatrixPoints } from "@/lib/destiny-matrix";
import { arcana } from "@/lib/birth-cards";
import type { UiStrings } from "@/lib/ui-strings";
import { ResultActions } from "@/components/native/ResultActions";

type Fields = { month: string; day: string; year: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Phase = "idle" | "result" | "error";

const PREFILL: Fields = { month: "12", day: "31", year: "1991" };
const SAMPLE_DATE = "1995-10-16"; // corners 16/10/6/5/10, tail 15-20-5

function formatDate(strings: UiStrings, date: { y: number; m: number; d: number }): string {
  return `${date.d} ${strings.monthNames[date.m - 1]} ${date.y}`;
}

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

function DateField({
  id,
  inputKey,
  label,
  placeholder,
  value,
  error,
  min,
  max,
  onChange,
}: {
  id: string;
  inputKey: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  min: number;
  max: number;
  onChange: (value: string) => void;
}) {
  return (
    <div className="ss-field">
      <label className="ss-field-label" htmlFor={id}>
        {label}
      </label>
      <input
        className="ss-field-control"
        id={id}
        data-tool-input={inputKey}
        name={inputKey}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        placeholder={placeholder}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p className="ss-hint" id={`${id}-error`} data-error>
          {error}
        </p>
      ) : null}
    </div>
  );
}

type NodeKind = "corner" | "diag" | "inner" | "ray" | "centre" | "spirit" | "shared";

const KIND_STYLE: Record<NodeKind, { fill: string; stroke: string; text: string }> = {
  corner: { fill: "#ffffff", stroke: "#185a4a", text: "#12333a" },
  diag: { fill: "#fbf5e7", stroke: "#8a7033", text: "#54420e" },
  inner: { fill: "#eef4f6", stroke: "#3e6b7e", text: "#17323e" },
  ray: { fill: "#ffffff", stroke: "#7f97a1", text: "#24404c" },
  centre: { fill: "#185a4a", stroke: "#185a4a", text: "#ffffff" },
  spirit: { fill: "#eef4f6", stroke: "#3e6b7e", text: "#17323e" },
  shared: { fill: "#8a7033", stroke: "#8a7033", text: "#ffffff" },
};

// Every point the engine computes has one drawn position. The octagram: the
// diamond carries the date (month top, day left, year right, sum bottom), the
// upright square carries the diagonals F..I, the inner square J..M hangs on
// the × diagonals, each axis carries its far/near/inner ray trio, the shared
// love/bridge/money points sit just outside the bottom-right edge.
const CHART_NODES: Array<{ k: string; x: number; y: number; r: number; kind: NodeKind }> = [
  { k: "B", x: 240, y: 90, r: 16, kind: "corner" },
  { k: "A", x: 90, y: 240, r: 16, kind: "corner" },
  { k: "C", x: 390, y: 240, r: 16, kind: "corner" },
  { k: "D", x: 240, y: 390, r: 16, kind: "corner" },
  { k: "F", x: 165, y: 165, r: 15, kind: "diag" },
  { k: "G", x: 315, y: 165, r: 15, kind: "diag" },
  { k: "H", x: 315, y: 315, r: 15, kind: "diag" },
  { k: "I", x: 165, y: 315, r: 15, kind: "diag" },
  { k: "J", x: 188, y: 188, r: 13, kind: "inner" },
  { k: "K", x: 292, y: 188, r: 13, kind: "inner" },
  { k: "L", x: 292, y: 292, r: 13, kind: "inner" },
  { k: "M", x: 188, y: 292, r: 13, kind: "inner" },
  { k: "aFar", x: 135, y: 240, r: 12, kind: "ray" },
  { k: "aNear", x: 172, y: 240, r: 12, kind: "ray" },
  { k: "aInner", x: 206, y: 240, r: 12, kind: "ray" },
  { k: "bFar", x: 240, y: 135, r: 12, kind: "ray" },
  { k: "bNear", x: 240, y: 172, r: 12, kind: "ray" },
  { k: "bInner", x: 240, y: 206, r: 12, kind: "ray" },
  { k: "cFar", x: 345, y: 240, r: 12, kind: "ray" },
  { k: "cNear", x: 308, y: 240, r: 12, kind: "ray" },
  { k: "cInner", x: 274, y: 240, r: 12, kind: "ray" },
  { k: "dFar", x: 240, y: 345, r: 12, kind: "ray" },
  { k: "dNear", x: 240, y: 308, r: 12, kind: "ray" },
  { k: "dInner", x: 240, y: 274, r: 12, kind: "ray" },
  { k: "fFar", x: 112, y: 112, r: 12, kind: "ray" },
  { k: "gFar", x: 368, y: 112, r: 12, kind: "ray" },
  { k: "hFar", x: 368, y: 368, r: 12, kind: "ray" },
  { k: "iFar", x: 112, y: 368, r: 12, kind: "ray" },
  { k: "E", x: 240, y: 240, r: 16, kind: "centre" },
  { k: "E2", x: 218, y: 218, r: 12, kind: "spirit" },
  { k: "E3", x: 240, y: 446, r: 14, kind: "spirit" },
  { k: "love", x: 302, y: 376, r: 13, kind: "shared" },
  { k: "bridge", x: 339, y: 339, r: 13, kind: "shared" },
  { k: "money", x: 376, y: 302, r: 13, kind: "shared" },
];

function MatrixChart({ points, label }: { points: MatrixPoints; label: string }) {
  return (
    <svg
      className="ss-matrix-chart"
      viewBox="0 0 480 480"
      role="img"
      aria-label={label}
      focusable="false"
    >
      {/* skeleton: diamond, upright square, axes and × diagonals */}
      <path d="M240 90 L390 240 L240 390 L90 240 Z" fill="none" stroke="#d3dee3" strokeWidth="1.5" />
      <path d="M165 165 L315 165 L315 315 L165 315 Z" fill="none" stroke="#d3dee3" strokeWidth="1.5" />
      <path d="M90 240 H390 M240 90 V390" stroke="#e6ecef" strokeWidth="1" fill="none" />
      <path d="M165 165 L315 315 M315 165 L165 315" stroke="#e6ecef" strokeWidth="1" fill="none" />
      {/* the shared edge the love and money lines sit on */}
      <path d="M240 390 L390 240" stroke="#8a7033" strokeWidth="1.5" opacity="0.4" fill="none" />
      {CHART_NODES.map((node) => {
        const style = KIND_STYLE[node.kind];
        const n = points[node.k];
        const font = node.r >= 15 ? 14 : node.r >= 13 ? 12 : 11;
        return (
          <g key={node.k}>
            <circle cx={node.x} cy={node.y} r={node.r} fill={style.fill} stroke={style.stroke} strokeWidth="1.5" />
            <text
              x={node.x}
              y={node.y + 0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={font}
              fontWeight={node.kind === "corner" || node.kind === "centre" ? 600 : 400}
              fill={style.text}
            >
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

type LineRow = { label: string; values: [number, number, number] };

function LinesList({ strings, matrix }: { strings: UiStrings; matrix: DestinyMatrix }) {
  const rows: LineRow[] = [
    { label: strings.lineTail, values: matrix.tail },
    { label: strings.lineTalent, values: matrix.talent },
    { label: strings.lineLove, values: matrix.loveLine },
    { label: strings.lineMoney, values: matrix.moneyLine },
  ];
  const purpose: Array<[string, number]> = [
    [strings.purposeSky, matrix.purpose.sky],
    [strings.purposeEarth, matrix.purpose.earth],
    [strings.purposePersonal, matrix.purpose.personal],
    [strings.purposeSocial, matrix.purpose.social],
    [strings.purposePlanetary, matrix.purpose.planetary],
  ];
  return (
    <>
      <h3 className="ss-result-heading">{strings.matrixLinesHeading}</h3>
      <ul className="ss-matrix-lines">
        {rows.map((row) => (
          <li className="ss-matrix-line" key={row.label}>
            <span className="ss-matrix-line-label">{row.label}</span>
            <span className="ss-matrix-line-values">
              {row.values.map((n, index) => (
                <span className="ss-matrix-line-value" key={index}>
                  <strong>{n}</strong> {arcana(n).name}
                  {index < row.values.length - 1 ? <span aria-hidden="true"> → </span> : null}
                </span>
              ))}
            </span>
          </li>
        ))}
        {purpose.map(([label, n]) => (
          <li className="ss-matrix-line" key={label}>
            <span className="ss-matrix-line-label">{label}</span>
            <span className="ss-matrix-line-values">
              <strong>{n}</strong> {arcana(n).name}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const TABLE_ROWS: Array<{ k: string; label: keyof UiStrings }> = [
  { k: "E", label: "rowCentre" },
  { k: "E2", label: "rowSpiritual" },
  { k: "E3", label: "rowPlanetary" },
  { k: "A", label: "rowDay" },
  { k: "B", label: "rowMonthC" },
  { k: "C", label: "rowYearC" },
  { k: "D", label: "rowSumC" },
  { k: "F", label: "rowDiagFL" },
  { k: "G", label: "rowDiagTR" },
  { k: "H", label: "rowDiagBR" },
  { k: "I", label: "rowDiagBL" },
  { k: "J", label: "rowInnerFL" },
  { k: "K", label: "rowInnerTR" },
  { k: "L", label: "rowInnerBR" },
  { k: "M", label: "rowInnerBL" },
  { k: "aNear", label: "rowDayNear" },
  { k: "aFar", label: "rowDayFar" },
  { k: "aInner", label: "rowDayInner" },
  { k: "bNear", label: "rowMonthNear" },
  { k: "bFar", label: "rowMonthFar" },
  { k: "bInner", label: "rowMonthInner" },
  { k: "cNear", label: "rowYearNear" },
  { k: "cFar", label: "rowYearFar" },
  { k: "cInner", label: "rowYearInner" },
  { k: "dNear", label: "rowSumNear" },
  { k: "dFar", label: "rowSumFar" },
  { k: "dInner", label: "rowSumInner" },
  { k: "fFar", label: "rowDiagFarFL" },
  { k: "gFar", label: "rowDiagFarTR" },
  { k: "hFar", label: "rowDiagFarBR" },
  { k: "iFar", label: "rowDiagFarBL" },
  { k: "love", label: "rowLovePoint" },
  { k: "bridge", label: "rowBridgePoint" },
  { k: "money", label: "rowMoneyPoint" },
];

function PositionsTable({ strings, points }: { strings: UiStrings; points: MatrixPoints }) {
  return (
    <>
      <h3 className="ss-result-heading">{strings.matrixPositionsHeading}</h3>
      <div className="ss-scroll">
        <table className="ss-matrix-table">
          <thead>
            <tr>
              <th scope="col">Position</th>
              <th scope="col">Arcana</th>
              <th scope="col">Card</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_ROWS.map((row) => {
              const n = points[row.k];
              const card = arcana(n);
              return (
                <tr key={row.k}>
                  <th scope="row">{strings[row.label]}</th>
                  <td className="ss-matrix-table-number">{n}</td>
                  <td>{card.name}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

const SAMPLE = destinyMatrixFor({ y: 1995, m: 10, d: 16 });

export function DestinyMatrixTool({ strings }: { strings: UiStrings }) {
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

  const dateEcho = result ? formatDate(strings, result.date) : "";
  const sample = SAMPLE;

  return (
    <>
    <section
      id="tool"
      className="ss-tool"
      data-capability="destiny-matrix"
      data-operation="matrix.chart"
      data-state={phase === "error" ? "error" : result ? "success" : "idle"}
      data-task-reason={phase === "error" ? "invalid-date" : undefined}
      aria-label={strings.matrixAria}
    >
      <form className="ss-tool-body" onSubmit={submit} noValidate>
        <div className="ss-wells">
          <DateField
            id="mx-month"
            inputKey="month"
            label={strings.monthLabel}
            placeholder={strings.monthPlaceholder}
            value={fields.month}
            error={errors.month}
            min={1}
            max={12}
            onChange={setField("month")}
          />
          <DateField
            id="mx-day"
            inputKey="day"
            label={strings.dayLabel}
            placeholder={strings.dayPlaceholder}
            value={fields.day}
            error={errors.day}
            min={1}
            max={31}
            onChange={setField("day")}
          />
          <DateField
            id="mx-year"
            inputKey="year"
            label={strings.yearLabel}
            placeholder={strings.yearPlaceholder}
            value={fields.year}
            error={errors.year}
            min={1900}
            max={2100}
            onChange={setField("year")}
          />
        </div>
        <div className="ss-action capability-actions">
          <button
            className="ss-primary primary"
            id="btn"
            type="submit"
            data-tool-action="run"
            data-jtbd-action="build-destiny-matrix"
            aria-disabled={!ready || undefined}
          >
            {ready ? strings.matrixReady : strings.primaryNotReady}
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
                {strings.matrixDatePrefix} {dateEcho}
              </p>
              <MatrixChart points={result.points} label={`${strings.matrixChartLabel} ${dateEcho}`} />
              <p className="ss-chart-intro">{strings.matrixResultIntro}</p>
              <LinesList strings={strings} matrix={result} />
              <PositionsTable strings={strings} points={result.points} />
              <p className="ss-tool-note">
                {strings.lineTail}: {sumPath(result.points.A, result.points.B, result.points.C)} — {result.tail[0]}-{result.tail[1]}-{result.tail[2]}
              </p>
              <ResultActions
                text={`${strings.matrixDatePrefix} ${dateEcho}. ${strings.lineTail}: ${result.tail[0]}-${result.tail[1]}-${result.tail[2]}`}
              />
            </>
          ) : null}
        </div>
      </form>
    </section>
      {sample ? (
        <aside className="ss-sample" data-shipsite-sample>
          <p className="ss-sample-tag">{strings.sampleTag}</p>
          <h3 className="ss-sample-title">Born 16 October 1995</h3>
          <p className="ss-sample-intro">
            A real calculation from this page's engine: corners 16, 10, 6, 5 and 10, with the karmic tail
            {" "}{sample.tail[0]}-{sample.tail[1]}-{sample.tail[2]}.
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
              document.getElementById("mx-month")?.focus();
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

export default DestinyMatrixTool;
