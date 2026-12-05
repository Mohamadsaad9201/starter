"use client";

import { useState, type FormEvent } from "react";
import { animated, useSpring } from "@react-spring/web";

import { contactContent } from "@/data/mocks/contact";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * The `design-inquiry` Netlify form. It is in the static HTML (detected at
 * deploy by `data-netlify`) and submitted with fetch as url-encoded form data,
 * so the visitor stays on the page; without JS it posts to /thanks.
 */
export const ContactForm = () => {
  const [status, setStatus] = useState<Status>("idle");
  const done = useSpring({ opacity: status === "sent" ? 1 : 0, y: status === "sent" ? 0 : 12, config: { tension: 120, friction: 22 } });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    const body = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => body.append(k, String(v)));
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <animated.div
        role="status"
        className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-10"
        style={{ opacity: done.opacity, transform: done.y.to((y) => `translateY(${y}px)`) }}
      >
        <p className="font-display text-[clamp(32px,3.4vw,52px)] leading-none">{contactContent.success.title}</p>
        <p className="text-[16px] text-muted">{contactContent.success.text}</p>
      </animated.div>
    );
  }

  const field = "w-full rounded-none border border-line-strong bg-surface-raised px-5 py-4 text-[16px] text-paper placeholder:text-muted/70 font-display text-[19px] normal-case tracking-normal focus:border-accent focus:outline-none";

  return (
    <form
      name="design-inquiry"
      method="POST"
      action="/thanks"
      data-netlify="true"
      netlify-honeypot="bot-field"
      onSubmit={onSubmit}
      className="flex flex-col gap-6"
    >
      <input type="hidden" name="form-name" value="design-inquiry" />
      <input type="hidden" name="subject" value="New project inquiry — Moody Designs" />
      <p hidden>
        <label>
          Don’t fill this out: <input name="bot-field" />
        </label>
      </p>
      <div className="grid grid-cols-2 gap-6 max-sm:grid-cols-1">
        <label className="caps flex flex-col gap-3 text-[10px] text-paper/75">
          Your name
          <input name="name" autoComplete="name" required className={field} placeholder="Jane Smith" />
        </label>
        <label className="caps flex flex-col gap-3 text-[10px] text-paper/75">
          Email address
          <input name="email" type="email" autoComplete="email" required className={field} placeholder="jane@company.com" />
        </label>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="caps mb-2 text-[10px] text-paper/75">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {contactContent.services.map((s) => (
            <label key={s} className="cursor-pointer rounded-btn border border-line-strong px-4 py-2 text-[14px] text-paper/85 has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-accent-ink">
              <input type="checkbox" name="services" value={s} className="sr-only" />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="caps flex flex-col gap-3 text-[10px] text-paper/75">
        Tell me about the project
        <textarea name="brief" rows={5} required className={field} placeholder="What are you building, and when do you need it?" />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-3 rounded-btn bg-accent px-8 py-4 caps text-[11px] leading-none text-accent-ink disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send inquiry"} <span aria-hidden="true">↗</span>
        </button>
        {status === "error" && (
          <p role="alert" className="text-[14px] text-accent-soft">
            {contactContent.error}
          </p>
        )}
      </div>
    </form>
  );
};
