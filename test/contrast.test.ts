import { expect, test } from "bun:test";
import { contrastRatio, loadPairs, measure } from "../scripts/contrast.ts";
import type { Token } from "../scripts/values.ts";

function grey(channel: number, alpha = 1) {
  return { components: [channel, channel, channel] as const, alpha };
}

test("a grey emitted as #777777 fails AA on white", () => {
  expect(contrastRatio(grey(0.465), grey(1))).toBeCloseTo(4.478, 3);
});

test("only emitted inputs are quantized: half black uses CSS 0.5 or Kotlin byte 128", () => {
  expect(contrastRatio(grey(0, 0.5), grey(1), "regent")).toBeCloseTo(3.977, 3);
  expect(contrastRatio(grey(0, 0.5), grey(1), "gloriana")).toBeCloseTo(4.004, 3);
});

test("a shaded picture keeps fractional channels through luminance measurement", () => {
  const tokens = new Map<string, Token>([
    ["label", { type: "color", value: grey(1) }],
    ["shade", { type: "color", value: grey(0, 0.55) }],
    ["picture", { type: "color", value: grey(1) }],
  ]);
  const result = measure([{ brand: "regent", mode: "light", tokens }], [
    { foreground: "label", background: "shade", over: "picture", role: "text" },
  ]);
  if (!result.ok) throw new Error(result.problems.join());
  expect(result.value[0]?.ratio).toBeCloseTo(4.759, 3);
});

test("darkening the avatar label does not darken the brightest picture", async () => {
  const pairs = await loadPairs(`${import.meta.dir}/..`);
  if (!pairs.ok) throw new Error(pairs.problems.join());
  const avatar = pairs.value.filter((pair) => pair.foreground === "on-avatar");
  const tokens = new Map<string, Token>([
    ["on-avatar", { type: "color", value: grey(245 / 255) }],
    ["picture-shade", { type: "color", value: grey(0, 0.55) }],
  ]);
  const result = measure([{ brand: "gloriana", mode: "light", tokens }], avatar);
  if (!result.ok) throw new Error(result.problems.join());
  expect(result.value.map(({ passes }) => passes)).toEqual([false]);
  expect(result.value[0]?.ratio).toBeCloseTo(4.349, 3);
});
