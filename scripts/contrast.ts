import { readJson, type Checked, type Theme } from "./tokens.ts";
import { isRecord, type Color } from "./values.ts";

export const contrastFile = "tokens/contrast.json";

const minimumRatio = { text: 4.5, control: 3 } as const;
type Role = keyof typeof minimumRatio;

export type Pair = { readonly foreground: string; readonly background: string; readonly role: Role };

export type Measurement = {
  readonly theme: string;
  readonly pair: Pair;
  readonly ratio: number;
  readonly passes: boolean;
};

function isRole(value: unknown): value is Role {
  return value === "text" || value === "control";
}

export async function loadPairs(root: string): Promise<Checked<readonly Pair[]>> {
  const problems: string[] = [];
  const json = await readJson(root, contrastFile, problems);
  if (json !== undefined && !Array.isArray(json)) problems.push(`${contrastFile}: must hold a list of pairs`);
  const pairs = (Array.isArray(json) ? json : []).flatMap((entry: unknown, index): Pair[] => {
    if (
      isRecord(entry) &&
      typeof entry["foreground"] === "string" &&
      typeof entry["background"] === "string" &&
      isRole(entry["role"])
    ) {
      return [{ foreground: entry["foreground"], background: entry["background"], role: entry["role"] }];
    }
    problems.push(`${contrastFile}: pair ${index + 1} needs a foreground and background token path and a role, "text" or "control"`);
    return [];
  });
  return problems.length === 0 ? { ok: true, value: pairs } : { ok: false, problems };
}

function linear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]: Color["components"]): number {
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function over(foreground: Color, background: Color): Color["components"] {
  const blend = (top: number, bottom: number) => top * foreground.alpha + bottom * (1 - foreground.alpha);
  const [red, green, blue] = foreground.components;
  const [bottomRed, bottomGreen, bottomBlue] = background.components;
  return [blend(red, bottomRed), blend(green, bottomGreen), blend(blue, bottomBlue)];
}

export function contrastRatio(foreground: Color, background: Color): number {
  const top = luminance(over(foreground, background));
  const bottom = luminance(background.components);
  return (Math.max(top, bottom) + 0.05) / (Math.min(top, bottom) + 0.05);
}

function colorAt(theme: Theme, path: string): Color | string {
  const token = theme.tokens.get(path);
  if (!token) return `${path} is not a token`;
  if (token.type !== "color") return `${path} is a ${token.type}, not a color`;
  return token.value;
}

export function measure(themes: readonly Theme[], pairs: readonly Pair[]): Checked<readonly Measurement[]> {
  const problems: string[] = [];
  const measurements = themes.flatMap((theme) =>
    pairs.flatMap((pair): Measurement[] => {
      const foreground = colorAt(theme, pair.foreground);
      const background = colorAt(theme, pair.background);
      for (const problem of [foreground, background]) {
        if (typeof problem === "string") problems.push(`${contrastFile}: ${problem}`);
      }
      if (typeof foreground === "string" || typeof background === "string") return [];
      if (background.alpha < 1) {
        problems.push(`${contrastFile}: ${pair.background} is translucent, so its contrast depends on what lies under it`);
        return [];
      }
      const ratio = contrastRatio(foreground, background);
      return [{ theme: `${theme.brand} ${theme.mode}`, pair, ratio, passes: ratio >= minimumRatio[pair.role] }];
    }),
  );
  const unique = [...new Set(problems)];
  return unique.length === 0 ? { ok: true, value: measurements } : { ok: false, problems: unique };
}

function truncated(ratio: number): string {
  return (Math.floor(ratio * 100) / 100).toFixed(2);
}

export function describe(measurement: Measurement): string {
  const { theme, pair, ratio, passes } = measurement;
  const verdict = passes ? "ok" : `FAIL, below ${minimumRatio[pair.role]}:1`;
  return `${theme.padEnd(14)} ${pair.role.padEnd(7)} ${pair.foreground} on ${pair.background}  ${truncated(ratio)}:1  ${verdict}`;
}
