import { expect, test } from "bun:test";
import { springSamples } from "../generator/spring.ts";

test("the first moving position is stable across macOS and Linux", () => {
  const { positions } = springSamples(1, 550, 1, 1024);
  expect(positions[1]).toBe(0.016782281);
});

test("a spring settles at ten seconds even when its final bound rounds up to the threshold", () => {
  const stiffnessWhoseBoundRoundsUpToThreshold = 0.440677186;
  const { duration } = springSamples(1, stiffnessWhoseBoundRoundsUpToThreshold, 0.01, 1);
  expect(duration).toBe(10_000);
});

test("an overdamped spring settles later than critical damping and a stalled spring fails generation", () => {
  const critical = springSamples(1, 550, 1, 300);
  const slow = springSamples(2, 550, 1, 300);
  expect(slow.duration).toBeGreaterThan(critical.duration);
  expect(slow.positions.every((position) => position <= 1)).toBe(true);
  expect(() => springSamples(0.00001, 550, 1, 300)).toThrow("does not settle");
});
