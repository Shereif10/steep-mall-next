"use client";

import { useState, type FormEvent } from "react";
import type { Content } from "@/lib/content";

const Options = ({ of }: { of: Content["contact"]["modes"] }) =>
  of.map(([value, text]) => <option key={value} value={value}>{text}</option>);

/* TODO: not connected yet. Nothing is sent until CIVILIA says where the requests should go. */
export function ContactForm({ c }: { c: Content["contact"] }) {
  const [message, setMessage] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const digits = String(data.get("phone")).replace(/[^\d٠-٩]/g, "");
    setMessage(!name || digits.length < 8 ? c.missing : c.done.replace("{name}", () => name));
  };
  return (
    <form id="form" className="blk-in" noValidate onSubmit={submit}>
      <div className="two">
        <label>{c.name}<input id="fname" name="name" autoComplete="name" required /></label>
        <label>{c.mobile}<input id="fphone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required /></label>
      </div>
      <div className="two">
        <label>{c.want}<select id="fmode" name="mode"><Options of={c.modes} /></select></label>
        <label>{c.space}<select id="ftype" name="type"><Options of={c.types} /></select></label>
      </div>
      <button type="submit">{c.send}</button>
      <p id="sent" role="status" aria-live="polite">{message}</p>
    </form>
  );
}
