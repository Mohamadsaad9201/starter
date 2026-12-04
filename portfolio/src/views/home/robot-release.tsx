"use client";

import { useLayoutEffect } from "react";

import { isRobotView } from "@/components/common/robot-view";
import { useLoaderStore } from "@/hooks/use-loader";

const release = () => useLoaderStore.setState({ ready: true, revealed: true });
// At module evaluation, from the server's marker: the header's entrance spring
// reads `revealed` on its first render.
if (isRobotView()) release();

/**
 * What the intro loader would have released. The robot form renders no
 * loader, and the header reveals itself only on `useLoaderStore.revealed`.
 */
export const RobotRelease = () => {
  useLayoutEffect(release, []);
  return null;
};
