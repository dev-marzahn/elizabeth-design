import { expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findHardCodedValues } from "../scripts/reference-guard.ts";
import { hardCodedReferenceValues } from "../scripts/reference-sources.ts";
import { loadThemes } from "../scripts/tokens.ts";

const tokens = new Set(["space-4", "surface", "motion-effects-fast-easing", "motion-effects-fast-duration"]);

function guard(path: string, text: string): string[] {
  return findHardCodedValues([{ path, text }], tokens);
}

test("a hard-coded colour, size or duration is named with its file and line", () => {
  const component = [
    "<template>",
    '  <p style="padding: 12px">Saved 3s ago</p>',
    "</template>",
    '<script setup lang="ts">',
    'const tint = "#5b4a9e";',
    "setTimeout(close, 1200);",
    "</script>",
    "<style scoped>",
    ".chip { background: oklch(0.6 0.1 300); border-color: white; }",
    ".chip { animation-duration: 0.2s; }",
    "</style>",
  ].join("\n");

  expect(guard("sections/demo/Chip.vue", component)).toEqual([
    "sections/demo/Chip.vue:2: size 12px is not a token",
    "sections/demo/Chip.vue:5: colour #5b4a9e is not a token",
    "sections/demo/Chip.vue:6: setTimeout with a literal delay; read a duration token",
    "sections/demo/Chip.vue:9: colour oklch() is not a token",
    "sections/demo/Chip.vue:9: colour white is not a token",
    "sections/demo/Chip.vue:10: duration 0.2s is not a token",
  ]);
});

test("invalid styles report their source line instead of aborting the check", () => {
  expect(guard("a.css", "\n.a{color:red")).toEqual(["a.css:2: invalid CSS"]);
  expect(guard("a.vue", "<template/>\n<style>\n.a{color:red</style>")).toEqual(["a.vue:3: invalid CSS"]);
});

test("motion must use a spring easing in every layer", () => {
  const css = [
    ".a { transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing); }",
    ".b { transition: opacity var(--motion-effects-fast-duration) ease-out; }",
    ".c { transition: translate var(--motion-effects-fast-duration) cubic-bezier(0.2, 0, 0, 1); }",
    ".d { transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing), translate var(--motion-effects-fast-duration); }",
    ".e { transition: none !important; }",
  ].join("\n");

  expect(guard("src/motion.css", css)).toEqual([
    "src/motion.css:2: transition needs a motion.spatial.* or motion.effects.* easing in every layer",
    "src/motion.css:2: curve ease-out is not a spring; use motion.spatial.* or motion.effects.*",
    "src/motion.css:3: transition needs a motion.spatial.* or motion.effects.* easing in every layer",
    "src/motion.css:3: curve cubic-bezier() is not a spring; use motion.spatial.* or motion.effects.*",
    "src/motion.css:4: transition needs a motion.spatial.* or motion.effects.* easing in every layer",
  ]);
});

test("a custom property must be a token or declared in the page", () => {
  const css = ".a { --lift: var(--space-4); margin: var(--lift); padding: var(--space-5); }";
  expect(guard("src/a.css", css)).toEqual(["src/a.css:1: --space-5 is neither a token nor declared in the page"]);
});

test("custom values and fallbacks cannot hide colours or lengths", () => {
  expect(guard("a.css", ".a{--ink:red;color:var(--ink);background:var(--surface, blue);padding:1rex}")).toEqual([
    "a.css:1: colour red is not a token",
    "a.css:1: colour blue is not a token",
    "a.css:1: size 1rex is not a token",
  ]);
});

test("the tangent function is not read as the colour tan", () => {
  expect(guard("a.css", ".a{--slope:tan(var(--space-4));--ink:tan}")).toEqual(["a.css:1: colour tan is not a token"]);
});

test("motion cannot default to ease or replace a generated spring", () => {
  const duration = "transition-property:opacity;transition-duration:var(--motion-effects-fast-duration)";
  expect(guard("a.css", `.a{${duration}}`)).not.toHaveLength(0);
  expect(guard("a.css", `.a{${duration};transition-timing-function:var(--motion-effects-fast-easing)}`)).toEqual([]);
  expect(guard("a.css", ".a{--motion-effects-fast-easing:ease;transition:opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing)}")).not.toHaveLength(0);
});

test("SVG presentation attributes and bound style values retain their properties", () => {
  const svg = `<svg width="24"\n fill="#fff"\n :style="{color:'red',transition:'opacity ease'}"/>`;
  expect(guard("a.vue", svg)).toEqual([
    "a.vue:1: size 24 is not a token",
    "a.vue:2: colour #fff is not a token",
    "a.vue:3: colour red is not a token",
    "a.vue:3: transition needs a motion.spatial.* or motion.effects.* easing in every layer",
    "a.vue:3: curve ease is not a spring; use motion.spatial.* or motion.effects.*",
  ]);
});

test("style literals cannot hide in variables, entry fields or cssText", () => {
  const script = [
    'const pad = "10px 20px";',
    'const entry = {name:"12px", title:"#fff", label:"red", prompt:"ease-out", instruction:"2ms"};',
    'el.style.cssText = "width: 10px; color: red";',
    'const copy = "Press to save changes";',
  ].join("\n");
  expect(guard("a.ts", script)).toEqual([
    "a.ts:1: size 10px is not a token",
    "a.ts:1: size 20px is not a token",
    "a.ts:2: size 12px is not a token",
    "a.ts:2: colour #fff is not a token",
    "a.ts:2: colour red is not a token",
    "a.ts:2: curve ease-out is not a spring; use motion.spatial.* or motion.effects.*",
    "a.ts:2: duration 2ms is not a token",
    "a.ts:3: size 10px is not a token",
    "a.ts:3: colour red is not a token",
  ]);
});

test("a colour word reads as a colour only when it is the whole script literal", () => {
  expect(guard("a.ts", 'const alert = "Red alert";')).toEqual([]);
  expect(guard("a.ts", 'const swatch = "red";')).toEqual(["a.ts:1: colour red is not a token"]);
});

test("timer and animation arguments and duration literals in script copy are checked", () => {
  const hits = guard("a.ts", 'el.animate([], 200);\nsetTimeout(()=>{run();}, 250);\nconst rule = "Saved 3s ago"');
  expect(hits).toHaveLength(3);
  expect(hits[2]).toBe("a.ts:3: duration 3s is not a token");
  expect(hits[0]).toContain("a.ts:1: animate");
  expect(hits[1]).toContain("a.ts:2: setTimeout");
  expect(guard("a.ts", "el.animate([], {duration: settle})")).toHaveLength(1);
  expect(guard("a.vue", `<div :style="{transitionDuration:'var(--motion-effects-fast-duration)'}"/>`)).toHaveLength(1);
  expect(guard("a.ts", 'const entry = {rule:"Saved 3s ago"}')).toEqual(["a.ts:1: duration 3s is not a token"]);
});

test("the page's one viewport breakpoint is allowed by name and every other width still fails", () => {
  const viewport = 'const expanded = "(min-width: 840px)";\nconst dense = `${expanded} and (pointer: fine)`;';
  expect(guard("viewport.ts", viewport)).toEqual([]);
  expect(guard("page.css", "@media (min-width: 840px) { .rail { display: block; } }")).toEqual([]);
  expect(guard("viewport.ts", 'const expanded = "(min-width: 600px)";')).toEqual(["viewport.ts:1: size 600px is not a token"]);
  expect(guard("viewport.ts", 'const compact = "(max-width: 840px)";')).toEqual(["viewport.ts:1: size 840px is not a token"]);
  expect(guard("page.css", "@media (min-width: 841px) { .a { display: none; } }")).toEqual(["page.css:1: size 841px is not a token"]);
  expect(guard("page.css", ".rail { inline-size: 840px; }")).toEqual(["page.css:1: size 840px is not a token"]);
});

test("mentioning a custom property does not declare it", () => {
  expect(guard("a.ts", 'const a="--typo";const b="var(--typo)"')).toHaveLength(1);
  expect(guard("a.ts", 'el.style.setProperty("--ink", "var(--surface)"); el.style.color="var(--ink)"')).toEqual([]);
});

test("the walker finds nested script and SVG violations without following links or reading component tests", async () => {
  const themes = await loadThemes(".");
  if (!themes.ok) throw new Error(themes.problems.join("\n"));
  const root = await mkdtemp(join(tmpdir(), "reference-"));
  try {
    const folder = join(root, "reference/sections/demo");
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, "paint.js"), 'el.style.color="red"');
    await writeFile(join(folder, "icon.svg"), '<svg fill="#fff"/>');
    await writeFile(join(folder, "demo.test.ts"), "const viewport = { width: 800, height: 600 }");
    await symlink(folder, join(root, "reference/src"));
    for (const dir of ["assets", "build", "node_modules"]) {
      const directory = join(root, "reference", dir);
      await mkdir(directory);
      await writeFile(join(directory, "badge.js"), 'const width = "4px"');
      await writeFile(join(directory, "badge.config.ts"), 'const colour = "#fff"');
    }
    expect(await hardCodedReferenceValues(root, themes.value)).toEqual([
      "reference/assets/badge.config.ts:1: colour #fff is not a token",
      "reference/assets/badge.js:1: size 4px is not a token",
      "reference/sections/demo/icon.svg:1: colour #fff is not a token",
      "reference/sections/demo/paint.js:1: colour red is not a token",
    ]);
  } finally {
    await rm(root, { recursive: true });
  }
});
