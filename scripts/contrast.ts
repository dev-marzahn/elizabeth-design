import { toEightBit, toLinear } from "./srgb.ts";
import { readJson, type Checked, type Theme } from "./tokens.ts";
import { isRecord, type Color } from "./values.ts";

export const contrastFile = "tokens/contrast.json";

const minimumRatio = { text: 4.5, control: 3 } as const;
type Role = keyof typeof minimumRatio;

const brightestPicture = { name: "#ffffff", color: { components: [1, 1, 1], alpha: 1 } } as const;

type StateLayer = {
  readonly opacity: string;
  readonly color?: string;
};

export type Pair = {
  readonly foreground: string;
  readonly background: string;
  readonly over?: string;
  readonly stateLayer?: StateLayer;
  readonly role: Role;
};

export type Measurement = {
  readonly theme: string;
  readonly pair: Pair;
  readonly ratio: number;
  readonly passes: boolean;
};

function isRole(value: unknown): value is Role {
  return value === "text" || value === "control";
}

function parsePair(entry: unknown): Pair | undefined {
  if (!isRecord(entry)) return undefined;
  const { foreground, background, over, stateLayer, stateLayerColor, role } = entry;
  if (typeof foreground !== "string" || typeof background !== "string" || !isRole(role)) return undefined;
  if (over !== undefined && typeof over !== "string") return undefined;
  if (stateLayer !== undefined && typeof stateLayer !== "string") return undefined;
  if (stateLayerColor !== undefined && (typeof stateLayerColor !== "string" || stateLayer === undefined)) return undefined;
  return {
    foreground,
    background,
    ...(over === undefined ? {} : { over }),
    ...(stateLayer === undefined
      ? {}
      : { stateLayer: { opacity: stateLayer, ...(stateLayerColor === undefined ? {} : { color: stateLayerColor }) } }),
    role,
  };
}

export async function loadPairs(root: string): Promise<Checked<readonly Pair[]>> {
  const problems: string[] = [];
  const json = await readJson(root, contrastFile, problems);
  if (json !== undefined && !Array.isArray(json)) problems.push(`${contrastFile}: must hold a list of pairs`);
  const pairs = (Array.isArray(json) ? json : []).flatMap((entry: unknown, index): Pair[] => {
    const pair = parsePair(entry);
    if (pair) return [pair];
    problems.push(
      `${contrastFile}: pair ${index + 1} needs a foreground and background token path, ` +
        `an optional "over" token path or ${brightestPicture.name}, ` +
        `an optional "stateLayer" number token path, which can have a "stateLayerColor" color token path, ` +
        `and a role, "text" or "control"`,
    );
    return [];
  });
  return problems.length === 0 ? { ok: true, value: pairs } : { ok: false, problems };
}

function luminance([red, green, blue]: Color["components"]): number {
  return 0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
}

function emittedNumber(value: number): number {
  return Number(value.toFixed(6));
}

function emitted({ components: [r, g, b], alpha }: Color, brand: Theme["brand"]): Color {
  return {
    components: [toEightBit(r), toEightBit(g), toEightBit(b)],
    alpha: brand === "gloriana" ? toEightBit(alpha) : emittedNumber(alpha),
  };
}

function over(top: Color, bottom: Color): Color {
  if (top.alpha === 1) return top;
  const blend = (upper: number, lower: number) => upper * top.alpha + lower * (1 - top.alpha);
  const [red, green, blue] = top.components;
  const [lowerRed, lowerGreen, lowerBlue] = bottom.components;
  return { components: [blend(red, lowerRed), blend(green, lowerGreen), blend(blue, lowerBlue)], alpha: 1 };
}

export function contrastRatio(foreground: Color, background: Color, brand: Theme["brand"] = "regent"): number {
  return renderedRatio(emitted(foreground, brand), emitted(background, brand));
}

function renderedRatio(foreground: Color, base: Color): number {
  const top = luminance(over(foreground, base).components);
  const bottom = luminance(base.components);
  return (Math.max(top, bottom) + 0.05) / (Math.min(top, bottom) + 0.05);
}

function colorAt(theme: Theme, path: string): Color | string {
  const token = theme.tokens.get(path);
  if (!token) return `${path} is not a token`;
  if (token.type !== "color") return `${path} is a ${token.type}, not a color`;
  return token.value;
}

function opacityAt(theme: Theme, path: string): number | string {
  const token = theme.tokens.get(path);
  if (!token) return `${path} is not a token`;
  if (token.type !== "number") return `${path} is a ${token.type}, not a number`;
  if (token.value < 0 || token.value > 1) return `${path} must be between 0 and 1`;
  return token.value;
}

function opaqueBackground(theme: Theme, pair: Pair): Color | string {
  const background = colorAt(theme, pair.background);
  if (typeof background === "string") return background;
  if (pair.over === undefined) return background.alpha < 1 ? background : emitted(background, theme.brand);
  const base = pair.over === brightestPicture.name ? brightestPicture.color : colorAt(theme, pair.over);
  if (typeof base === "string" || base.alpha < 1) return base;
  return over(emitted(background, theme.brand), emitted(base, theme.brand));
}

function renderedStateLayer(theme: Theme, { stateLayer, foreground }: Pair): Color | string | undefined {
  if (stateLayer === undefined) return undefined;
  const opacity = opacityAt(theme, stateLayer.opacity);
  if (typeof opacity === "string") return opacity;
  const color = colorAt(theme, stateLayer.color ?? foreground);
  if (typeof color === "string") return color;
  const { components, alpha } = emitted(color, theme.brand);
  return { components, alpha: alpha * emittedNumber(opacity) };
}

function translucentProblem(pair: Pair): string {
  const layer = pair.over ?? pair.background;
  const advice = pair.over === undefined ? `; name what lies under it with "over"` : "";
  return `${contrastFile}: ${layer} is translucent, so its contrast depends on what lies under it${advice}`;
}

export function measure(themes: readonly Theme[], pairs: readonly Pair[]): Checked<readonly Measurement[]> {
  const problems: string[] = [];
  const measurements = themes.flatMap((theme) =>
    pairs.flatMap((pair): Measurement[] => {
      const foreground = colorAt(theme, pair.foreground);
      const background = opaqueBackground(theme, pair);
      const stateLayer = renderedStateLayer(theme, pair);
      for (const problem of [foreground, background, stateLayer]) {
        if (typeof problem === "string") problems.push(`${contrastFile}: ${problem}`);
      }
      if (typeof foreground === "string" || typeof background === "string" || typeof stateLayer === "string") return [];
      if (background.alpha < 1) {
        problems.push(translucentProblem(pair));
        return [];
      }
      const surface = stateLayer === undefined ? background : over(stateLayer, background);
      const ratio = renderedRatio(emitted(foreground, theme.brand), surface);
      return [{ theme: `${theme.brand} ${theme.mode}`, pair, ratio, passes: ratio >= minimumRatio[pair.role] }];
    }),
  );
  const unique = [...new Set(problems)];
  return unique.length === 0 ? { ok: true, value: measurements } : { ok: false, problems: unique };
}

function truncated(ratio: number): string {
  return (Math.floor(ratio * 100) / 100).toFixed(2);
}

function describeStateLayer({ opacity, color }: StateLayer): string {
  return ` with ${opacity}${color === undefined ? "" : ` in ${color}`}`;
}

function describePair({ foreground, background, over: layer, stateLayer }: Pair): string {
  const base = `${background}${layer === undefined ? "" : ` over ${layer}`}`;
  return `${foreground} on ${base}${stateLayer === undefined ? "" : describeStateLayer(stateLayer)}`;
}

export function describe(measurement: Measurement): string {
  const { theme, pair, ratio, passes } = measurement;
  const verdict = passes ? "ok" : `FAIL, below ${minimumRatio[pair.role]}:1`;
  return `${theme.padEnd(14)} ${pair.role.padEnd(7)} ${describePair(pair)}  ${truncated(ratio)}:1  ${verdict}`;
}
