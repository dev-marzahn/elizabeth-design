import { expect, test } from "bun:test";
import { compile } from "tailwindcss";
import { regentCss } from "../generator/css.ts";
import { glorianaKotlin } from "../generator/kotlin.ts";
import { cssName, kotlinName, namesFor } from "../generator/names.ts";
import type { Theme } from "../scripts/tokens.ts";
import type { Token } from "../scripts/values.ts";
import { generated } from "./generated.ts";

const css = generated("dist/regent.css");

test("Tailwind utilities compile to defined, noncyclic token references", async () => {
  const examples = {
    font: { utility: "font-display", token: "elizabeth-font-display" },
    radius: { utility: "rounded-brand", token: "elizabeth-radius-brand" },
    shadow: { utility: "shadow-soft", token: "elizabeth-shadow-soft" },
    ease: { utility: "ease-spatial-fast", token: "motion-spatial-fast-easing" },
    color: { utility: "bg-accent", token: "accent" },
  };
  const mappings = css.split("@theme inline {")[1]?.split("}")[0] ?? "";
  const namespaces = new Set(Array.from(mappings.matchAll(/--(\w+)-[\w-]+:/g), match => match[1]));
  expect(namespaces).toEqual(new Set(Object.keys(examples)));
  const compiler = await compile(`${css}\n@tailwind utilities;`);
  const output = compiler.build(Object.values(examples).map(({ utility }) => utility));
  expect(output.match(/--([\w-]+): var\(--\1\)/g)).toBeNull();
  for (const { utility, token } of Object.values(examples)) {
    const rule = output.split(`.${utility} {`)[1]?.split("}")[0];
    expect(rule).toContain(`var(--${token})`);
    expect(output.includes(`--${token}:`)).toBe(true);
  }
});

function theme(entries: [string, Token][]): Theme {
  return { brand: "regent", mode: "light", tokens: new Map(entries) };
}

const number = { type: "number", value: 1 } as const;

test("Kotlin escapes keywords and literal dollar signs", () => {
  const source = theme([["when", number], ["font.ui", { type: "fontFamily", value: ["Face $Special"] }]]);
  const kotlin = glorianaKotlin(source, source);
  expect(kotlin).toContain('"Face \\$Special"');
  expect(kotlin).toContain("val `when`: Float");
});

test("unsupported segments and Kotlin-only collisions fail generation", () => {
  for (const name of [cssName, kotlinName]) expect(() => name("body size")).toThrow("body size");
  expect(() => namesFor(["surface-2", "surface2"], kotlinName)).toThrow("surface2");
});

test("Tailwind colour mappings cannot shadow a token", () => {
  const source = theme([["bg", { type: "color", value: { components: [1, 1, 1], alpha: 1 } }], ["color.bg", number]]);
  expect(() => regentCss(source, source)).toThrow("color-bg");
});

test("every CSS token has a Kotlin counterpart and no theme mapping references itself", () => {
  const kotlin = generated("dist/ElizabethTokens.kt");
  const rootRules = css.match(/:root[^{]*\{[^}]+\}/g)?.join("\n") ?? "";
  const declarations = [...rootRules.matchAll(/  --(?!elizabeth-)([\w-]+):/g)];
  const properties = [...kotlin.slice(kotlin.indexOf("object ElizabethTokens")).matchAll(/  val `?(\w+)`?:/g)];
  const derived = ["spatial", "effects"].flatMap(family =>
    ["fast", "default", "slow"].flatMap(speed => [`motion${family}${speed}duration`, `motion${family}${speed}easing`]),
  );
  const tokens = properties.map((match) => match[1]?.toLowerCase());
  expect(declarations.map((match) => match[1]?.replaceAll("-", "")).sort()).toEqual([...tokens, ...derived].sort());
  expect(css.match(/--([\w-]+): var\(--\1\)/g)).toBeNull();
});

test.each([
  ["type.displayLarge.touch.line-height", "type-display-large-touch-line-height", "typeDisplayLargeTouchLineHeight"],
  ["motion.spatial.fast.damping-ratio", "motion-spatial-fast-damping-ratio", "motionSpatialFastDampingRatio"],
  ["surface-2", "surface-2", "surface2"],
])("%s keeps its words in CSS and Kotlin", (path, css, kotlin) => {
  expect(cssName(path)).toBe(css);
  expect(kotlinName(path)).toBe(kotlin);
});

test("two paths that would share a name are refused", () => {
  expect(() => namesFor(["bg-alt", "bgAlt"], cssName)).toThrow("bg-alt");
});

test("a Kotlin name must start with a letter", () => {
  expect(() => kotlinName("2x")).toThrow("2x");
});
