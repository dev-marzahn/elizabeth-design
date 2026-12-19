import { byte } from "./srgb.ts";

export const pixelsPerRem = 16;

export function pixels({ value, unit }: Dimension): number {
  return unit === "rem" ? value * pixelsPerRem : value;
}

export function isTypePath(path: string): boolean {
  return path.startsWith("type.");
}

export type Color = {
  readonly components: readonly [number, number, number];
  readonly alpha: number;
};
export type Dimension = { readonly value: number; readonly unit: "px" | "rem" };
export type Duration = { readonly value: number; readonly unit: "ms" | "s" };
export type CubicBezier = readonly [number, number, number, number];
export type Shadow = {
  readonly color: Color;
  readonly offsetX: Dimension;
  readonly offsetY: Dimension;
  readonly blur: Dimension;
  readonly spread: Dimension;
  readonly inset: boolean;
};

export type Token =
  | { readonly type: "color"; readonly value: Color }
  | { readonly type: "dimension"; readonly value: Dimension }
  | { readonly type: "duration"; readonly value: Duration }
  | { readonly type: "cubicBezier"; readonly value: CubicBezier }
  | { readonly type: "fontFamily"; readonly value: readonly string[] }
  | { readonly type: "fontWeight"; readonly value: number }
  | { readonly type: "number"; readonly value: number }
  | { readonly type: "shadow"; readonly value: readonly Shadow[] };

export type TokenType = Token["type"];

export function isTokenType(type: unknown): type is TokenType {
  return typeof type === "string" && Object.hasOwn(expectedValue, type);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isUnitInterval(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0 && value <= 1;
}

function parseColor(raw: unknown): Color | undefined {
  if (!isRecord(raw) || raw["colorSpace"] !== "srgb") return undefined;
  const components = raw["components"];
  const { alpha = 1 } = raw;
  if (!Array.isArray(components) || components.length !== 3) return undefined;
  const [red, green, blue] = components;
  if (!isUnitInterval(red) || !isUnitInterval(green) || !isUnitInterval(blue)) return undefined;
  if (!isUnitInterval(alpha)) return undefined;
  const color: Color = { components: [red, green, blue], alpha };
  const hex = raw["hex"];
  if (hex !== undefined && (typeof hex !== "string" || hex.toLowerCase() !== toHex(color))) return undefined;
  return color;
}

export function toHex({ components }: Color): string {
  return `#${components.map((channel) => byte(channel).toString(16).padStart(2, "0")).join("")}`;
}

function parseMeasure<Unit extends string>(
  raw: unknown,
  units: readonly Unit[],
): { value: number; unit: Unit } | undefined {
  if (!isRecord(raw) || !isFiniteNumber(raw["value"])) return undefined;
  const unit = units.find((candidate) => candidate === raw["unit"]);
  return unit === undefined ? undefined : { value: raw["value"], unit };
}

function parseDuration(raw: unknown): Duration | undefined {
  const duration = parseMeasure(raw, ["ms", "s"] as const);
  return duration && duration.value >= 0 ? duration : undefined;
}

function parseCubicBezier(raw: unknown): CubicBezier | undefined {
  if (!Array.isArray(raw) || raw.length !== 4) return undefined;
  const [x1, y1, x2, y2] = raw;
  if (!isUnitInterval(x1) || !isFiniteNumber(y1) || !isUnitInterval(x2) || !isFiniteNumber(y2)) {
    return undefined;
  }
  return [x1, y1, x2, y2];
}

function parseFontFamily(raw: unknown): readonly string[] | undefined {
  const names = typeof raw === "string" ? [raw] : raw;
  if (!Array.isArray(names) || names.length === 0) return undefined;
  return names.every((name) => typeof name === "string" && name.length > 0) ? names : undefined;
}

function parseFontWeight(raw: unknown): number | undefined {
  return isFiniteNumber(raw) && raw >= 1 && raw <= 1000 ? raw : undefined;
}

function parseShadowLayer(raw: unknown): Shadow | undefined {
  if (!isRecord(raw)) return undefined;
  const color = parseColor(raw["color"]);
  const [offsetX, offsetY, blur, spread] = (["offsetX", "offsetY", "blur", "spread"] as const).map(
    (key) => parseMeasure(raw[key], ["px", "rem"] as const),
  );
  const { inset = false } = raw;
  if (!color || !offsetX || !offsetY || !blur || !spread || typeof inset !== "boolean") return undefined;
  return { color, offsetX, offsetY, blur, spread, inset };
}

function parseShadow(raw: unknown): readonly Shadow[] | undefined {
  const layers = (Array.isArray(raw) ? raw : [raw]).map(parseShadowLayer);
  if (layers.length === 0) return undefined;
  return layers.every((layer) => layer !== undefined) ? layers : undefined;
}

const expectedValue: Record<TokenType, string> = {
  color:
    '{ "colorSpace": "srgb", "components": [r, g, b] } with components and an optional alpha in 0..1, ' +
    'and an optional "hex" that matches the components',
  dimension: '{ "value": <number>, "unit": "px" | "rem" }',
  duration: '{ "value": <number ≥ 0>, "unit": "ms" | "s" }',
  cubicBezier: "[x1, y1, x2, y2] with x1 and x2 in 0..1",
  fontFamily: "a font name or a non-empty list of them",
  fontWeight: "a number from 1 to 1000",
  number: "a number",
  shadow: "a shadow object or a list of them, each with color, offsetX, offsetY, blur and spread",
};

function parseTypedValue(type: TokenType, raw: unknown): Token | undefined {
  switch (type) {
    case "color": {
      const value = parseColor(raw);
      return value && { type, value };
    }
    case "dimension": {
      const value = parseMeasure(raw, ["px", "rem"] as const);
      return value && { type, value };
    }
    case "duration": {
      const value = parseDuration(raw);
      return value && { type, value };
    }
    case "cubicBezier": {
      const value = parseCubicBezier(raw);
      return value && { type, value };
    }
    case "fontFamily": {
      const value = parseFontFamily(raw);
      return value && { type, value };
    }
    case "fontWeight": {
      const value = parseFontWeight(raw);
      return value === undefined ? undefined : { type, value };
    }
    case "number":
      return isFiniteNumber(raw) ? { type, value: raw } : undefined;
    case "shadow": {
      const value = parseShadow(raw);
      return value && { type, value };
    }
  }
}

export function parseToken(type: TokenType, raw: unknown): Token | string {
  return parseTypedValue(type, raw) ?? `a ${type} value must be ${expectedValue[type]}`;
}
