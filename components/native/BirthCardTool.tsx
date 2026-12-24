"use client";

// The birth card calculator: the site's one tool. Runs entirely in the browser
// (lib/birth-cards.ts, no network). The DOM contract lives in the tool spec:
// root section data-capability="birth-card-pair" data-operation="tool-spec"
// data-state, input#bd data-tool-input="birthdate", button.ss-primary
// data-jtbd-action, output #out data-tool-output. The primary button keeps one
// shape and hue through its states: not ready = aria-disabled with a label
// naming what is missing; ready = the verb; the result lands directly below.
import { useRef, useState } from "react";
import {
  computeBirthCards,
  parseBirthDate,
  SAMPLE_DATE,
  SAMPLE_PAIR,
  SPLIT_EXAMPLE,
  type BirthCard,
  type BirthCardPair,
} from "@/lib/birth-cards";
import { track } from "@/lib/shipsite-events";
import type { UiStrings } from "@/lib/ui-strings";

function MethodCard({
  tag,
  desc,
  card,
  strings,
}: {
  tag: string;
  desc: string;
  card: BirthCard;
  strings: UiStrings;
}) {
  return (
    <div className="ss-proof">
      <p className="ss-proof-tag">{tag}</p>
      <p className="ss-proof-line">
        <span className="ss-proof-number">{card.number}</span>
        <strong className="ss-proof-name">{card.name}</strong>
      </p>
      {card.keywords ? <p className="ss-proof-keywords">{card.keywords}</p> : null}
      {card.reading ? <p className="ss-proof-reading">{card.reading}</p> : null}
      {desc ? <p className="ss-proof-desc">{desc}</p> : null}
      <p className="ss-proof-path">
        <span className="ss-proof-path-label">{strings.pathLabel}</span>{" "}
        <code className="ss-proof-path-steps">{card.path}</code>
      </p>
    </div>
  );
}

export function BirthCardTool({ strings }: { strings: UiStrings }) {
  const [birthdate, setBirthdate] = useState("");
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [phase, setPhase] = useState<"idle" | "error" | "success">("idle");
  const [reason, setReason] = useState("bad_date");
  const [result, setResult] = useState<BirthCardPair | null>(null);
  const [runs, setRuns] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const ready = parseBirthDate(birthdate) !== null;

  function run(value: string) {
    const pair = computeBirthCards(value);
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

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) {
      setPhase("error");
      setReason("empty_date");
      track("task_error", { reason: "empty_date" });
      inputRef.current?.focus();
      return;
    }
    run(birthdate);
  }

  return (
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
        <div className="ss-field ss-field-birth">
          <label className="ss-field-label" htmlFor="bd">{strings.birthdateLabel}</label>
          <input
            ref={inputRef}
            className="ss-field-control"
            id="bd"
            data-tool-input="birthdate"
            name="birthdate"
            type="text"
            inputMode="numeric"
            autoComplete="bday"
            placeholder={strings.birthdatePlaceholder}
            value={birthdate}
            aria-invalid={phase === "error" || undefined}
            onChange={(event) => {
              setBirthdate(event.target.value);
              if (phase === "error") {
                setPhase("idle");
                setResult(null);
              }
            }}
          />
        </div>
        <p className="ss-field-value">{strings.birthdateHint}</p>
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
        <div className="ss-action">
          <button
            className="ss-primary primary"
            id="btn"
            type="submit"
            data-jtbd-action="reveal-birth-cards"
            aria-disabled={!ready || undefined}
          >
            {ready ? strings.primaryReady : strings.primaryNotReady}
          </button>
          {!ready && (
            <p className="ss-hint">{phase === "error" ? strings.birthdateError : strings.notReadyHint}</p>
          )}
        </div>
        <div className="ss-proofs" id="out" data-tool-output aria-live="polite">
          {result ? (
            <>
              <p className="ss-date-echo">{result.dateEcho}</p>
              <div className="ss-proof-grid">
                <MethodCard tag={strings.methodATag} desc={strings.methodADesc} card={result.a} strings={strings} />
                <MethodCard tag={strings.methodBTag} desc={strings.methodBDesc} card={result.b} strings={strings} />
              </div>
              <p className="ss-agree">
                {result.agree ? strings.methodsAgree : strings.methodsSplit} {SPLIT_EXAMPLE}
              </p>
              <p className="ss-deck-note">{strings.deckNote}</p>
            </>
          ) : null}
        </div>
      </form>
      {SAMPLE_PAIR ? (
        <aside className="ss-sample" data-shipsite-sample>
          <h3 className="ss-sample-title">{strings.sampleTitle}</h3>
          <p className="ss-sample-intro">{strings.sampleIntro}</p>
          <div className="ss-proof-grid ss-proof-grid-sample">
            <MethodCard tag={strings.methodATag} desc="" card={SAMPLE_PAIR.a} strings={strings} />
            <MethodCard tag={strings.methodBTag} desc="" card={SAMPLE_PAIR.b} strings={strings} />
          </div>
          <button
            type="button"
            className="ss-quiet-link ss-sample-run"
            data-shipsite-example
            aria-label={strings.trySample + " (born 31 December 1991)"}
            onClick={() => {
              setBirthdate(SAMPLE_DATE);
              inputRef.current?.focus();
            }}
          >
            {strings.trySample}
          </button>
          <p className="ss-sample-credit" data-shipsite-example-credit>{strings.sampleCredit}</p>
        </aside>
      ) : null}
    </section>
  );
}
