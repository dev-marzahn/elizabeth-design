import { expect, test } from "bun:test";
import { springSamples } from "../generator/spring.ts";

test("an overdamped spring settles later than critical damping and a stalled spring fails generation", () => {
  const critical = springSamples(1, 550, 1, 300);
  const slow = springSamples(2, 550, 1, 300);
  expect(slow.frames.length).toBeGreaterThan(critical.frames.length);
  expect(slow.frames.every(([position]) => position <= 1)).toBe(true);
  expect(() => springSamples(0.00001, 550, 1, 300)).toThrow("does not settle");
});
