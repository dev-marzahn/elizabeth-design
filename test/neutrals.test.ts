import { expect, test } from "bun:test";
import { join } from "node:path";
import { loadThemes, type Theme } from "../scripts/tokens.ts";
import { toHex } from "../scripts/values.ts";

const glorianaNeutrals = {
  "bg": ["#FAF8F7", "#121111"],
  "bg-alt": ["#F3F0ED", "#0E0D0D"],
  "pane": ["#FCFBFA", "#151413"],
  "surface": ["#FFFFFF", "#191817"],
  "surface-2": ["#F2EFEC", "#22201F"],
  "surface-3": ["#E7E4DF", "#2B2928"],
  "text": ["#1B1918", "#E6E5E5"],
  "text-muted": ["#4D4B48", "#B5B3B0"],
  "text-subtle": ["#676462", "#999592"],
  "on-neutral": ["#FFFFFF", "#121111"],
  "border-strong": ["#D2CFC9", "#343231"],
  "border": ["#E4E1DC", "#242322"],
  "border-subtle": ["#ECE9E6", "#1D1C1C"],
  "inverse": ["#1B1918", "#F5F5F4"],
  "inverse-fg": ["#FFFFFF", "#1B1918"],
  "scrim": ["#1B1918", "#000000"],
  "paused": ["#A5A3A1", "#555351"],
  "shadow-ink": ["#383331", "#000000"],
  "secondary-fixed": ["#E7E4DF", "#E7E4DF"],
  "secondary-fixed-dim": ["#D2CFC9", "#D2CFC9"],
  "on-secondary-fixed": ["#1B1918", "#1B1918"],
  "on-secondary-fixed-variant": ["#4D4B48", "#4D4B48"],
} as const;

async function glorianaTheme(mode: "light" | "dark"): Promise<Theme> {
  const themes = await loadThemes(join(import.meta.dir, ".."));
  if (!themes.ok) throw new Error(themes.problems.join("\n"));
  const theme = themes.value.find((candidate) => candidate.brand === "gloriana" && candidate.mode === mode);
  if (!theme) throw new Error(`no gloriana ${mode} theme`);
  return theme;
}

test.each([["light", 0], ["dark", 1]] as const)("Gloriana's generated %s neutrals keep their pinned stone ramp and fixed roles", async (mode, column) => {
  const theme = await glorianaTheme(mode);
  const generated = Object.keys(glorianaNeutrals).map((path) => {
    const token = theme.tokens.get(path);
    return [path, token?.type === "color" ? toHex(token.value).toUpperCase() : token?.type];
  });
  const expected = Object.entries(glorianaNeutrals).map(([path, values]) => [path, values[column]]);
  expect(generated).toEqual(expected);
});
