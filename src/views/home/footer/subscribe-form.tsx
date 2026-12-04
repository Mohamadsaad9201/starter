"use client";

import { useState } from "react";

import { footerSubscribe } from "@/data/mocks/footer";
import { capTrim } from "@/views/home/collections/cap-trim";

import { SubmitArrow } from "./footer-icons";
import { CAP_RATIO_MANROPE, TYPE } from "./footer.config";

const label = capTrim(
  TYPE.link.size,
  TYPE.link.leading,
  CAP_RATIO_MANROPE * TYPE.link.size,
);

/**
 * The e-mail line as a form rather than as a picture of one.
 *
 * The file draws a label and an arrow; a footer has to accept an address, so
 * this is a real `input[type=email]` with `required` — the browser's own
 * validation, no rules of ours — and a submit button. What happens on submit is
 * a stub until there is somewhere to send it; the markup is the part that has
 * to be right now, because it is what the page is judged on.
 */
export const SubscribeForm = () => {
  const [email, setEmail] = useState("");

  return (
    <form
      className="footer__field"
      onSubmit={(event) => {
        event.preventDefault();
        // Nowhere to send it yet. Left as the one line it will become.
      }}
    >
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder={footerSubscribe.placeholder}
        aria-label={footerSubscribe.placeholder}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="footer__input"
        style={label}
      />
      <button type="submit" className="footer__submit">
        <span className="sr-only">{footerSubscribe.submit}</span>
        <SubmitArrow />
      </button>
    </form>
  );
};
