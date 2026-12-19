import type { Theme } from "../scripts/tokens.ts";
import { pixels } from "../scripts/values.ts";
import { tokenOf } from "./themes.ts";

export const maxTravelPixels = 1024;
const samplesPerSecond = 120;
const maxSeconds = 10;

export function expressiveSprings(theme: Theme) {
  const number = (path: string) => {
    const token = tokenOf(theme, path);
    if (token.type !== "number") throw new Error(`${path}: expected a number`);
    return token.value;
  };
  const bounds = tokenOf(theme, "motion.settle.bounds");
  if (bounds.type !== "dimension") throw new Error("motion.settle.bounds: expected a dimension");
  return ["spatial", "effects"].flatMap((family) => {
    const spatial = family === "spatial";
    const settle = spatial ? pixels(bounds.value) : number("motion.settle.alpha");
    return ["fast", "default", "slow"].map((speed) => {
      const name = `motion.${family}.${speed}`;
      const ratio = number(`${name}.damping-ratio`);
      const stiffness = number(`${name}.stiffness`);
      const { positions, duration } = springSamples(ratio, stiffness, settle, spatial ? maxTravelPixels : 1);
      const easing = `linear(${positions.join(", ")})`;
      return { name, spatial, ratio, stiffness, settle, positions, easing, duration };
    });
  });
}

function response(ratio: number, time: number) {
  if (ratio === 1) {
    const remaining = Math.exp(-time) * (1 + time);
    return { remaining, bound: remaining };
  }
  if (ratio > 1) {
    const fast = ratio + Math.sqrt(ratio * ratio - 1);
    const slow = 1 / fast;
    const remaining = (fast * Math.exp(-slow * time) - slow * Math.exp(-fast * time)) / (fast - slow);
    return { remaining, bound: remaining };
  }
  const frequency = Math.sqrt(1 - ratio * ratio);
  const phase = frequency * time;
  const decay = Math.exp(-ratio * time);
  const remaining = decay * (Math.cos(phase) + ratio / frequency * Math.sin(phase));
  return { remaining, bound: decay / frequency };
}

export function springSamples(ratio: number, stiffness: number, threshold: number, distance: number) {
  const step = Math.sqrt(stiffness) / samplesPerSecond;
  const positions = [0];
  for (let i = 1; i <= samplesPerSecond * maxSeconds; i++) {
    const { remaining, bound } = response(ratio, i * step);
    if (bound * distance < threshold) {
      positions.push(1);
      return { positions, duration: Number((i * 1000 / samplesPerSecond).toFixed(3)) };
    }
    positions.push(Number((1 - remaining).toFixed(9)));
  }
  throw new Error(`Spring ${ratio}/${stiffness} does not settle within ${maxSeconds} seconds`);
}
