import type { Theme } from "../scripts/tokens.ts";
import { byte } from "../scripts/srgb.ts";
import { isTypePath, pixelsPerRem, toHex, type Color, type Dimension, type Shadow, type Token } from "../scripts/values.ts";
import { cssName, namesFor } from "./names.ts";
import { expressiveSprings } from "./spring.ts";
import { sameValue, splitByMode, tokenOf } from "./themes.ts";

const genericFamilies = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "emoji", "math"]);

const nativeNamespace = /^(font|radius|shadow)\./;

function number(value: number): string {
  return String(Number(value.toFixed(6)));
}

function color(value: Color): string {
  if (value.alpha === 1) return toHex(value);
  const [red, green, blue] = value.components.map(byte);
  return `rgb(${red} ${green} ${blue} / ${number(value.alpha)})`;
}

function dimension({ value, unit }: Dimension): string {
  return `${number(value)}${unit}`;
}

function shadowLayer(layer: Shadow): string {
  const geometry = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(dimension).join(" ");
  return `${layer.inset ? "inset " : ""}${geometry} ${color(layer.color)}`;
}

function fontFamily(names: readonly string[]): string {
  return names.map((name) => (genericFamilies.has(name) ? name : JSON.stringify(name))).join(", ");
}

export function cssValue(path: string, token: Token): string {
  switch (token.type) {
    case "color":
      return color(token.value);
    case "dimension":
      if (isTypePath(path) && token.value.unit === "px") return `${number(token.value.value / pixelsPerRem)}rem`;
      return dimension(token.value);
    case "duration":
      return `${number(token.value.value)}${token.value.unit}`;
    case "cubicBezier":
      return `cubic-bezier(${token.value.map(number).join(", ")})`;
    case "fontFamily":
      return fontFamily(token.value);
    case "fontWeight":
    case "number":
      return number(token.value);
    case "shadow":
      return token.value.map(shadowLayer).join(", ");
  }
}

function tailwindName(path: string, token: Token, name: string): string | undefined {
  if (token.type === "color") return `color-${name}`;
  return nativeNamespace.test(path) ? name : undefined;
}

function block(selector: string, lines: readonly string[]): string {
  return `${selector} {\n${lines.map((line) => `  ${line}\n`).join("")}}\n`;
}

export function regentCss(light: Theme, dark: Theme): string {
  const reserve = namesFor(light.tokens.keys(), cssName);
  const { themed } = splitByMode(light, dark);
  const darkChanges = new Set(themed.filter((path) => !sameValue(tokenOf(light, path), tokenOf(dark, path))));
  const base: string[] = [];
  const overrides: string[] = [];
  const themedAliases: string[] = [];
  const mappings: string[] = [];
  for (const [path, token] of light.tokens) {
    const name = cssName(path);
    const mapped = tailwindName(path, token, name);
    const backing = mapped === name ? `elizabeth-${name}` : name;
    if (backing !== name) reserve(backing, path);
    if (mapped && mapped !== name) reserve(mapped, path);
    base.push(`--${backing}: ${cssValue(path, token)};`);
    const changes = darkChanges.has(path);
    if (changes) overrides.push(`--${backing}: ${cssValue(path, tokenOf(dark, path))};`);
    if (mapped) {
      const alias = `--${mapped}: var(--${backing});`;
      mappings.push(alias);
      if (mapped === name) (changes ? themedAliases : base).push(alias);
    }
  }
  for (const { name, easing, duration } of expressiveSprings(light)) {
    const prefix = cssName(name);
    const utility = prefix.replace(/^motion-/, "ease-");
    reserve(`${prefix}-easing`, name);
    reserve(`${prefix}-duration`, name);
    reserve(utility, name);
    base.push(`--${prefix}-easing: ${easing};`, `--${prefix}-duration: ${duration}ms;`);
    mappings.push(`--${utility}: var(--${prefix}-easing);`);
  }
  return [
    block(":root", base),
    block(".dark", overrides),
    ...(themedAliases.length ? [block(":root, .dark", themedAliases)] : []),
    block("@theme inline", mappings),
  ].join("\n");
}
