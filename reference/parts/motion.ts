import { nextTick, ref } from "vue";

export type SpringKind = "spatial" | "effects";
export type SpringSpeed = "fast" | "default" | "slow";
export type PlainDuration = "skeleton-delay" | "copy-feedback";

const millisecondsPerSecond = 1000;

export function motionReduced(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function milliseconds(element: Element, property: string): number {
  const value = getComputedStyle(element).getPropertyValue(property).trim();
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) throw new Error(`${property} is not set on the page`);
  return value.endsWith("ms") || !value.endsWith("s") ? amount : amount * millisecondsPerSecond;
}

export function springDuration(kind: SpringKind, speed: SpringSpeed, element: Element = document.documentElement): number {
  return milliseconds(element, `--motion-${kind}-${speed}-duration`);
}

export function plainDuration(name: PlainDuration): number {
  return milliseconds(document.documentElement, `--motion-${name}`);
}

export function effectDuration(speed: SpringSpeed): number {
  return motionReduced() ? 0 : springDuration("effects", speed);
}

type MotionHold = (held: boolean) => void;

function heldByClass(element: HTMLElement): MotionHold {
  return (held) => element.classList.toggle("rp-jump", held);
}

function applyPendingStyles(): void {
  void document.documentElement.offsetWidth;
}

async function changeHeld(hold: MotionHold, change: () => void): Promise<void> {
  hold(true);
  change();
  await nextTick();
  applyPendingStyles();
  hold(false);
}

async function restartHeld(hold: MotionHold, from: () => void, to: () => void): Promise<void> {
  await changeHeld(hold, from);
  to();
}

export function jump(element: HTMLElement, change: () => void): Promise<void> {
  return changeHeld(heldByClass(element), change);
}

export function restartTransition(element: HTMLElement, from: () => void, to: () => void): Promise<void> {
  return restartHeld(heldByClass(element), from, to);
}

export async function moveFrom(element: HTMLElement, origin: DOMRect): Promise<void> {
  const target = element.getBoundingClientRect();
  await restartTransition(
    element,
    () => (element.style.translate = `${origin.left - target.left}px ${origin.top - target.top}px`),
    () => element.style.removeProperty("translate"),
  );
}

export function useShowAgain() {
  const shown = ref(true);
  const instant = ref(false);

  function showAgain(): Promise<void> {
    return restartHeld(
      (held) => (instant.value = held),
      () => (shown.value = false),
      () => (shown.value = true),
    );
  }

  return { shown, instant, showAgain };
}
