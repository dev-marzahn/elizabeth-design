import { onBeforeUnmount, ref, type Ref } from "vue";
import type { Look } from "./look.ts";

export type SpringKind = "spatial" | "effects";
export type SpringSpeed = "fast" | "default" | "slow";

export function springDuration(element: Element, kind: SpringKind, speed: SpringSpeed): number {
  const milliseconds = Number.parseFloat(getComputedStyle(element).getPropertyValue(`--motion-${kind}-${speed}-duration`));
  if (!Number.isFinite(milliseconds)) throw new Error(`motion.${kind}.${speed} has no settle duration in this theme`);
  return milliseconds;
}

export function motionReduced(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface PressDemo {
  readonly look: Readonly<Ref<Look | undefined>>;
  replay(): void;
  takeOver(): void;
}

export function usePressDemo(target: Readonly<Ref<Element | null>>): PressDemo {
  const look = ref<Look>();
  let release: ReturnType<typeof setTimeout> | undefined;

  function takeOver(): void {
    clearTimeout(release);
    release = undefined;
    look.value = undefined;
  }

  function replay(): void {
    takeOver();
    const element = target.value;
    if (!element || motionReduced()) return;
    look.value = "pressed";
    release = setTimeout(takeOver, springDuration(element, "spatial", "fast"));
  }

  onBeforeUnmount(takeOver);
  return { look, replay, takeOver };
}
