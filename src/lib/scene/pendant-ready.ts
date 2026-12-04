// 📖 Docs: obsidian/frontend/utils.md

/**
 * One-shot signal: the hero pendant is ready to show — its scene compiled and
 * drew a frame, or the page decided to keep the poster (bot, no WebGL 2, load
 * failure). The preloader waits on it so the gate never lifts onto a poster
 * that is about to be swapped.
 */

let resolveReady: () => void = () => {};
const ready = new Promise<void>((resolve) => {
  resolveReady = resolve;
});

export const markPendantReady = (): void => resolveReady();

/** Resolves when the pendant is ready, or after `timeoutMs` — whichever is first. */
export const whenPendantReady = (timeoutMs: number): Promise<void> =>
  Promise.race([
    ready,
    new Promise<void>((resolve) => {
      setTimeout(resolve, timeoutMs);
    }),
  ]);
