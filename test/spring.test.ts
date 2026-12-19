import { expect, test } from "bun:test";
import { springSamples } from "../generator/spring.ts";

test("the screen spring emits the same first moving frame on macOS and Linux", () => {
  const { frames } = springSamples(1, 550, 1, 1024);
  expect(frames[1]).toEqual([0.016782281, 0.983217719]);
});

test("a spring settles at ten seconds even when its final bound rounds up to the threshold", () => {
  const stiffnessWhoseBoundRoundsUpToThreshold = 0.440677186;
  const { frames, interval } = springSamples(1, stiffnessWhoseBoundRoundsUpToThreshold, 0.01, 1);
  expect((frames.length - 1) * interval).toBe(10_000);
  expect(frames.at(-1)?.[1]).toBe(0.01);
});

test("an overdamped spring settles later than critical damping and a stalled spring fails generation", () => {
  const critical = springSamples(1, 550, 1, 300);
  const slow = springSamples(2, 550, 1, 300);
  expect(slow.frames.length).toBeGreaterThan(critical.frames.length);
  expect(slow.frames.every(([position]) => position <= 1)).toBe(true);
  expect(() => springSamples(0.00001, 550, 1, 300)).toThrow("does not settle");
});
