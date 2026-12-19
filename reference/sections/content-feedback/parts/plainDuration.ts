type PlainDuration = "skeleton-delay" | "copy-feedback";
type FadeSpring = "effects-fast";

const millisecondsPerSecond = 1000;

function durationProperty(property: string): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(property).trim();
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) throw new Error(`${property} is not set on the page`);
  return value.endsWith("ms") ? amount : amount * millisecondsPerSecond;
}

export function plainDuration(name: PlainDuration): number {
  return durationProperty(`--motion-${name}`);
}

export function fadeDuration(spring: FadeSpring): number {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return durationProperty(`--motion-${spring}-duration`);
}
