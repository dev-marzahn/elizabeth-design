import { cssValue } from "../../generator/css.ts";
import { fontFaces } from "../../generator/fonts.ts";
import { cssName, namesFor } from "../../generator/names.ts";
import { expressiveSprings } from "../../generator/spring.ts";
import type { Theme } from "../../scripts/tokens.ts";

const densities = ["dense", "touch"] as const;
type Density = (typeof densities)[number];
const typeRole = /^type\.([^.]+)\.family$/;

function themeProperties(theme: Theme): Map<string, string> {
  const reserve = namesFor(theme.tokens.keys(), cssName);
  const properties = new Map<string, string>();
  for (const [path, token] of theme.tokens) properties.set(cssName(path), cssValue(path, token));
  for (const { name, easing, duration } of expressiveSprings(theme)) {
    for (const [suffix, value] of [["easing", easing], ["duration", `${duration}ms`]] as const) {
      const property = `${cssName(name)}-${suffix}`;
      reserve(property, name);
      properties.set(property, value);
    }
  }
  for (const [alias, pair] of densityPairs([...theme.tokens.keys()])) reserve(cssName(alias), `density alias for ${pair.dense}`);
  return properties;
}

function densityPairs(paths: readonly string[]): Map<string, Record<Density, string>> {
  const pairs = new Map<string, Record<Density, string>>();
  for (const path of paths) {
    const parts = path.split(".");
    const index = parts.indexOf("dense");
    if (index < 0) continue;
    parts[index] = "touch";
    const touch = parts.join(".");
    if (!paths.includes(touch)) continue;
    parts.splice(index, 1);
    const alias = parts.join(".");
    if (pairs.has(alias)) throw new Error(`Duplicate density alias: ${alias}`);
    pairs.set(alias, { dense: path, touch });
  }
  return pairs;
}

function densityBlocks(paths: readonly string[]): string[] {
  const pairs = densityPairs(paths);
  return densities.map((density) => {
    const declarations = [...pairs].map(([alias, pair]) => `  --${cssName(alias)}: var(--${cssName(pair[density])});\n`).join("");
    return `[data-density="${density}"] {\n${declarations}}\n`;
  });
}

function typeClasses(paths: readonly string[]): string[] {
  return paths.flatMap((path) => {
    const role = typeRole.exec(path)?.[1];
    if (!role) return [];
    const name = cssName(`type.${role}`);
    return [
      `.${name} {\n  font-family: var(--${name}-family);\n  font-weight: var(--${name}-weight);\n` +
        `  font-size: var(--${name}-size);\n  line-height: var(--${name}-line-height);\n  letter-spacing: var(--${name}-tracking);\n}\n`,
    ];
  });
}

function tokenPaths(themes: readonly Theme[]): string[] {
  return [...(themes[0]?.tokens.keys() ?? [])];
}

export function tokenPropertyNames(themes: readonly Theme[]): ReadonlySet<string> {
  const densityAliases = [...densityPairs(tokenPaths(themes)).keys()].map(cssName);
  return new Set([...themes.flatMap((theme) => [...themeProperties(theme).keys()]), ...densityAliases]);
}

export function themeSheet(themes: readonly Theme[], fontsUrl: string): string {
  const paths = tokenPaths(themes);
  const blocks = themes.map((theme) => {
    const declarations = [...themeProperties(theme)].map(([name, value]) => `  --${name}: ${value};\n`).join("");
    return `[data-app="${theme.brand}"][data-mode="${theme.mode}"] {\n${declarations}  color-scheme: ${theme.mode};\n}\n`;
  });
  return [fontFaces(fontsUrl), ...blocks, ...densityBlocks(paths), ...typeClasses(paths)].join("\n");
}
