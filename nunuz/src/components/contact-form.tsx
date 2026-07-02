"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setSent(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Message failed to send");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="card-nz bg-mint-soft/60 p-8 text-center">
        <p className="text-5xl" aria-hidden>💌</p>
        <h2 className="mt-3 font-display text-2xl font-bold">Message received!</h2>
        <p className="mt-1 text-ink-soft">We usually reply within one working day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-nz space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-nz" htmlFor="c-name">Name</label>
          <input id="c-name" required minLength={2} className="input-nz" value={form.name} onChange={set("name")} />
        </div>
        <div>
          <label className="label-nz" htmlFor="c-email">Email</label>
          <input id="c-email" type="email" required className="input-nz" value={form.email} onChange={set("email")} />
        </div>
      </div>
      <div>
        <label className="label-nz" htmlFor="c-subject">Subject</label>
        <input id="c-subject" required minLength={2} className="input-nz" value={form.subject} onChange={set("subject")} placeholder="Order help, sizing, anything!" />
      </div>
      <div>
        <label className="label-nz" htmlFor="c-message">Message</label>
        <textarea id="c-message" required minLength={5} rows={5} className="input-nz" value={form.message} onChange={set("message")} />
      </div>
      <button type="submit" disabled={busy} className="btn-gradient disabled:opacity-60">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Send className="h-5 w-5" aria-hidden />}
        Send message
      </button>
    </form>
  );
}
