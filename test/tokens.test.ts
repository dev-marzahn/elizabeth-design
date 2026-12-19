import { afterEach, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { brands, loadThemes, modes } from "../scripts/tokens.ts";

const black = { colorSpace: "srgb", components: [0, 0, 0] };
const color = { $type: "color", $value: black };
const number = { $type: "number", $value: 1 };
const projects: string[] = [];

afterEach(async () => {
  for (const project of projects.splice(0)) await rm(project, { recursive: true });
});

async function validate(shared: object, mode = {}, accent = {}, outside = {}) {
  const root = await mkdtemp(join(tmpdir(), "themes-"));
  projects.push(root);
  const save = (file: string, value: object) => Bun.write(join(root, `tokens/${file}.json`), JSON.stringify(value));
  await save("shared", shared);
  for (const name of modes) {
    await save(name, mode);
    for (const brand of brands) await save(`${brand}/${name}`, { accent, ...outside });
  }
  const result = await loadThemes(root);
  return result.ok ? [] : result.problems;
}

test("a token cannot also be a group across sources, in either order", async () => {
  const leaf = { surface: color };
  const group = { surface: { base: color } };
  for (const problems of [await validate(leaf, group), await validate(group, leaf)]) {
    expect(problems).toContainEqual(expect.stringContaining("surface: both a token and a group"));
  }
});

test("null alpha and inset are not defaults; metadata is typed on groups and tokens", async () => {
  const zero = { value: 0, unit: "px" };
  const problems = await validate({
    $description: false,
    ink: { $type: "color", $value: { ...black, alpha: null } },
    shadow: {
      $type: "shadow",
      $value: { color: black, offsetX: zero, offsetY: zero, blur: zero, spread: zero, inset: null },
    },
    body: { ...color, $extensions: [], $deprecated: null },
  });
  for (const field of ["ink:", "shadow:", "$description", "body.$extensions", "body.$deprecated"]) {
    expect(problems).toContainEqual(expect.stringContaining(field));
  }
});

test("an app cannot supply a non-colour accent", async () => {
  expect(await validate({}, {}, { width: number })).toContainEqual(expect.stringContaining("accent.width"));
});

test("only app files own the accent group and cannot override status colours", async () => {
  expect(await validate({}, {}, {}, { success: color })).toContainEqual(expect.stringContaining("success: an app"));
  expect(await validate({ accent: { fill: color } })).toContainEqual(expect.stringContaining("accent group belongs"));
});

const neutral = { "elizabeth-design": { neutral: true } };

test("neutral markers must be boolean and belong on the source, not an alias", async () => {
  const errors = await validate({
    ink: { ...color, $extensions: { "elizabeth-design": { neutral: "true" } } },
    alias: { ...color, $value: "{ink}", $extensions: neutral },
  });
  expect(errors).toContainEqual(expect.stringContaining("neutral must be boolean"));
  expect(errors).toContainEqual(expect.stringContaining("alias: mark the source"));
});

test("springs refuse zero damping, stiffness and settle thresholds", async () => {
  const zero = { $type: "number", $value: 0 };
  const errors = await validate({ motion: {
    spatial: { fast: { "damping-ratio": zero } },
    effects: { slow: { stiffness: zero } },
    settle: { alpha: zero, bounds: { $type: "dimension", $value: { value: 0, unit: "px" } } },
  } });
  for (const name of ["damping-ratio", "stiffness", "alpha", "bounds"]) {
    expect(errors).toContainEqual(expect.stringContaining(`${name}: expected a positive`));
  }
});

test("only a shared or mode colour or shadow can follow the accent as a neutral", async () => {
  expect(await validate({ gap: { ...number, $extensions: neutral } })).toContainEqual(
    expect.stringContaining("only a colour or shadow"),
  );
  expect(await validate({}, {}, { $type: "color", $value: black, $extensions: neutral })).toContainEqual(
    expect.stringContaining("an app's own colours"),
  );
});

test("neutrals need every app to supply an accent colour", async () => {
  expect(await validate({ bg: { ...color, $extensions: neutral } }, {}, { fill: color })).toContainEqual(
    expect.stringContaining("needs an accent colour"),
  );
});

test("a shared alias cannot take its value from an app", async () => {
  const alias = { $type: "color", $value: "{accent.fill}" };
  expect(await validate({ base: alias }, {}, { fill: color })).toContainEqual(expect.stringContaining("base"));
});
