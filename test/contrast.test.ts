import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contrastRatio, describe, loadPairs, measure, type Measurement } from "../scripts/contrast.ts";
import { loadThemes } from "../scripts/tokens.ts";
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

test("a state-layered filled control fails AA when the content state layer drops contrast below 4.5:1", () => {
  const tokens = new Map<string, Token>([
    ["accent-fg", { type: "color", value: grey(1) }],
    ["accent", { type: "color", value: { components: [0.6588, 0.302, 0.4078], alpha: 1 } }],
    ["state-layer.hover", { type: "number", value: 0.08 }],
    ["state-layer.focus", { type: "number", value: 0.1 }],
  ]);
  const pairs = [
    { foreground: "accent-fg", background: "accent", stateLayer: { opacity: "state-layer.hover" }, role: "text" },
    { foreground: "accent-fg", background: "accent", stateLayer: { opacity: "state-layer.focus" }, role: "text" },
  ] as const;
  const regent = measure([{ brand: "regent", mode: "light", tokens }], pairs);
  if (!regent.ok) throw new Error(regent.problems.join());
  expect(regent.value.map(({ passes }) => passes)).toEqual([true, false]);
  expect(regent.value[0]?.ratio).toBeCloseTo(4.586, 3);
  expect(regent.value[1]?.ratio).toBeCloseTo(4.413, 3);
  expect(describe(regent.value[1]!)).toContain("accent-fg on accent with state-layer.focus  4.41:1  FAIL, below 4.5:1");

  const gloriana = measure([{ brand: "gloriana", mode: "light", tokens }], pairs);
  if (!gloriana.ok) throw new Error(gloriana.problems.join());
  expect(gloriana.value[1]?.ratio).toBeCloseTo(4.413, 3);
});

test("a state layer builds from the already-emitted foreground and emitted number opacity", () => {
  const tokens = new Map<string, Token>([
    ["fg", { type: "color", value: grey(0, 0.4999) }],
    ["bg", { type: "color", value: grey(1) }],
    ["layer", { type: "number", value: 0.5 }],
  ]);
  const gloriana = measure(
    [{ brand: "gloriana", mode: "light", tokens }],
    [{ foreground: "fg", background: "bg", stateLayer: { opacity: "layer" }, role: "text" }],
  );
  if (!gloriana.ok) throw new Error(gloriana.problems.join());
  expect(gloriana.value[0]?.ratio).toBeCloseTo(3.4314, 4);
});

test("a state layer takes the colour its pair names instead of the foreground's", () => {
  const tokens = new Map<string, Token>([
    ["black", { type: "color", value: grey(0) }],
    ["white", { type: "color", value: grey(1) }],
    ["layer", { type: "number", value: 0.5 }],
  ]);
  const result = measure(
    [{ brand: "regent", mode: "light", tokens }],
    [{ foreground: "black", background: "white", stateLayer: { opacity: "layer", color: "white" }, role: "text" }],
  );
  if (!result.ok) throw new Error(result.problems.join());
  expect(describe(result.value[0]!)).toContain("black on white with layer in white  21.00:1  ok");
});

function requireRow(byLayer: ReadonlyMap<string, Measurement>, layer: string, label: string): Measurement {
  const row = byLayer.get(layer);
  if (!row) throw new Error(`missing ${layer} measurement for ${label}`);
  return row;
}

test("the loaded pairs and themes measure filled and Snackbar state layers and pass AA", async () => {
  const root = `${import.meta.dir}/..`;
  const [themes, pairs] = await Promise.all([loadThemes(root), loadPairs(root)]);
  if (!themes.ok) throw new Error(themes.problems.join());
  if (!pairs.ok) throw new Error(pairs.problems.join());
  const measured = measure(themes.value, pairs.value);
  if (!measured.ok) throw new Error(measured.problems.join());
  const themeNames = themes.value.map(({ brand, mode }) => `${brand} ${mode}`);
  expect(themeNames.length).toBeGreaterThan(0);

  for (const [foreground, background] of [
    ["accent-fg", "accent"],
    ["inverse-accent", "inverse"],
    ["accent-text", "accent-soft"],
    ["text", "container-bright"],
    ["text-muted", "container-high"],
  ] as const) {
    const rows = measured.value.filter(
      ({ pair }) =>
        pair.foreground === foreground && pair.background === background && pair.stateLayer?.color === undefined,
    );
    for (const theme of themeNames) {
      const byLayer = new Map(
        rows.filter((row) => row.theme === theme).map((row) => [row.pair.stateLayer?.opacity ?? "rest", row]),
      );
      const label = `${foreground} on ${background} in ${theme}`;
      const rest = requireRow(byLayer, "rest", label);
      const hover = requireRow(byLayer, "state-layer.hover", label);
      const focus = requireRow(byLayer, "state-layer.focus", label);
      const pressed = requireRow(byLayer, "state-layer.pressed", label);
      expect(focus.ratio).toBeLessThan(rest.ratio);
      expect(pressed.ratio).toBeLessThan(rest.ratio);
      expect(hover.passes).toBe(true);
      expect(focus.passes).toBe(true);
      expect(pressed.passes).toBe(true);
    }
  }
});

test("a stateLayer must name a number token between 0 and 1", () => {
  const tokens = new Map<string, Token>([
    ["fg", { type: "color", value: grey(1) }],
    ["bg", { type: "color", value: grey(0) }],
    ["too-high", { type: "number", value: 1.2 }],
  ]);
  const result = measure(
    [{ brand: "regent", mode: "light", tokens }],
    [
      { foreground: "fg", background: "bg", stateLayer: { opacity: "missing" }, role: "text" },
      { foreground: "fg", background: "bg", stateLayer: { opacity: "fg" }, role: "text" },
      { foreground: "fg", background: "bg", stateLayer: { opacity: "too-high" }, role: "text" },
    ],
  );
  expect(result).toEqual({
    ok: false,
    problems: [
      "tokens/contrast.json: missing is not a token",
      "tokens/contrast.json: fg is a color, not a number",
      "tokens/contrast.json: too-high must be between 0 and 1",
    ],
  });
});

test("a pair with a stateLayerColor but no stateLayer is refused", async () => {
  const root = await mkdtemp(join(tmpdir(), "contrast-"));
  try {
    const rest = { foreground: "fg", background: "bg", role: "text" };
    await Bun.write(join(root, "tokens/contrast.json"), JSON.stringify([rest, { ...rest, stateLayerColor: "fg" }]));
    expect(await loadPairs(root)).toEqual({
      ok: false,
      problems: [expect.stringContaining("tokens/contrast.json: pair 2 needs")],
    });
  } finally {
    await rm(root, { recursive: true });
  }
});

test("a stateLayerColor must name a color token", () => {
  const tokens = new Map<string, Token>([
    ["fg", { type: "color", value: grey(1) }],
    ["bg", { type: "color", value: grey(0) }],
    ["layer", { type: "number", value: 0.08 }],
  ]);
  const result = measure(
    [{ brand: "regent", mode: "light", tokens }],
    [
      { foreground: "fg", background: "bg", stateLayer: { opacity: "layer", color: "missing" }, role: "text" },
      { foreground: "fg", background: "bg", stateLayer: { opacity: "layer", color: "layer" }, role: "text" },
    ],
  );
  expect(result).toEqual({
    ok: false,
    problems: [
      "tokens/contrast.json: missing is not a token",
      "tokens/contrast.json: layer is a number, not a color",
    ],
  });
});
