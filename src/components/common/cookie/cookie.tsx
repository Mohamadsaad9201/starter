// 📖 Docs: obsidian/frontend/components/common.md
"use client";

import { useEffect, useState } from "react";

import { CookieBanner } from "./cookie-banner";
import { CookiePreferencesModal } from "./cookie-preferences-modal";
import { useCookieStore } from "./cookie-store";

/**
 * Mount once at the root layout. Renders the bottom-right banner (until the
 * user has decided) and the preferences modal (when the user opens it).
 *
 * Hydration runs in a `useEffect` so the SSR pass and the first client render
 * agree on "not yet decided" — the banner only appears after the localStorage
 * read on the second client render.
 */
export const Cookie = () => {
  const hydrate = useCookieStore((s) => s.hydrate);
  // the robot form has no visitor to ask (D-016). Read after mount, from the
  // served marker, so the server and client renders stay the same.
  const [isRobot, setIsRobot] = useState(false);

  useEffect(() => {
    if (document.querySelector('meta[name="x-robot-view"]')) {
      setIsRobot(true);
      return;
    }
    hydrate();
  }, [hydrate]);

  if (isRobot) return null;

  return (
    <>
      <CookieBanner />
      <CookiePreferencesModal />
    </>
  );
};
