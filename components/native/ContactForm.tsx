"use client";

// The contact form: posts to the site's own Worker (POST /api/_site/contact),
// which keeps the message in D1 and answers { ok: true }. The status line is
// the contract's <p data-shipsite-status role="status" aria-live="polite">;
// errors render in it too, next to the form that caused them.
import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export function ContactForm({ strings }: { strings: UiStrings }) {
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!message) {
      setStatus({ kind: "error", text: strings.contactMissingMessage });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ kind: "error", text: strings.contactBadEmail });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, message, path: location.pathname }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      setStatus({ kind: "ok", text: strings.contactOk });
      form.reset();
    } catch {
      setStatus({ kind: "error", text: strings.contactError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ss-contact-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="ss-field">
        <label className="ss-field-label" htmlFor="contact-email">{strings.emailLabel}</label>
        <input
          className="ss-field-control"
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={strings.emailPlaceholder}
          required
        />
      </div>
      <div className="ss-field">
        <label className="ss-field-label" htmlFor="contact-message">{strings.messageLabel}</label>
        <textarea
          className="ss-field-control ss-textarea"
          id="contact-message"
          name="message"
          rows={6}
          placeholder={strings.messagePlaceholder}
          required
        />
      </div>
      <div className="ss-action">
        <button className="ss-primary primary" type="submit" aria-busy={busy || undefined}>
          {busy ? strings.contactSending : strings.contactSubmit}
        </button>
      </div>
      <p className="ss-contact-idle ss-small">{status ? "" : strings.contactIdle}</p>
      <p
        className={`ss-contact-status${status ? (status.kind === "ok" ? " ss-status-ok" : " ss-status-bad") : ""}`}
        data-shipsite-status
        role="status"
        aria-live="polite"
      >
        {status?.text ?? ""}
      </p>
    </form>
  );
}
