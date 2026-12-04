import Image from "next/image";

import {
  footerColumns,
  footerLegal,
  footerRights,
  footerSocial,
  footerSubscribe,
} from "@/data/mocks/footer";
import { WORDMARK } from "@/data/mocks/home";
import { capTrim } from "@/views/home/collections/cap-trim";

import { Separator } from "./footer-icons";
import { SubscribeForm } from "./subscribe-form";
import { CAP_RATIO_MANROPE, TYPE } from "./footer.config";

const line = capTrim(
  TYPE.link.size,
  TYPE.link.leading,
  CAP_RATIO_MANROPE * TYPE.link.size,
);

const note = capTrim(
  TYPE.note.size,
  TYPE.note.leading,
  CAP_RATIO_MANROPE * TYPE.note.size,
);

/**
 * The footer — Get Layers "Hero 5 (Footer)", 1556:753.
 *
 * A server component but for the e-mail line: everything else is links and
 * type, and none of it needs the client.
 *
 * The wordmark is the hero's own plate, not the file's mask. Figma paints a
 * white rectangle through an alpha mask cut from a PNG; the same PNG is already
 * in the project, its mark almost black on a clear field, so the colour comes
 * from a filter over it instead of from a second copy of the asset.
 */
export const FooterSection = () => (
  <footer className="footer">
    <span className="footer__logo">
      {/* Intrinsic dimensions rather than `fill`: the crop needs to set a width
          in `style`, and `fill` pins the image to 100% and rejects it. The same
          plate and the same crop the hero's header uses. */}
      <Image
        src={WORDMARK.src}
        alt={WORDMARK.name}
        width={WORDMARK.naturalWidth}
        height={WORDMARK.naturalHeight}
        sizes="160px"
        className="footer__mark"
        style={{
          width: `${WORDMARK.crop.width}%`,
          height: `${WORDMARK.crop.height}%`,
          left: `${WORDMARK.crop.left}%`,
          top: `${WORDMARK.crop.top}%`,
        }}
      />
    </span>

    <nav className="footer__columns" aria-label="Footer">
      {footerColumns.map((column) => (
        <div key={column.title} className="footer__column">
          <p className="footer__column-title" style={line}>
            {column.title}
          </p>
          <ul className="footer__list">
            {column.links.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="footer__link" style={line}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>

    <div className="footer__subscribe">
      <p className="footer__note" style={note}>
        {footerSubscribe.note}
      </p>
      <SubscribeForm />
    </div>

    {/* A rule over the small print. The design width has none — there the three
        parts of the last line are spread across the frame and read as one — but
        stacked they need something to close the block above them. */}
    <span className="footer__rule" aria-hidden />

    <p className="footer__rights" style={line}>
      {footerRights}
    </p>

    <ul className="footer__meta footer__meta--legal">
      {footerLegal.map((item, index) => (
        <li key={item.label} className="footer__meta-item">
          {index > 0 && <Separator />}
          <a href={item.href} className="footer__link" style={line}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>

    <ul className="footer__meta footer__meta--social">
      {footerSocial.map((item, index) => (
        <li key={item.label} className="footer__meta-item">
          {index > 0 && <Separator />}
          <a
            href={item.href}
            className="footer__link footer__link--bright"
            style={line}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  </footer>
);
