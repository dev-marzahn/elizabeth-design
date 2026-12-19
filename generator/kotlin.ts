import type { Theme } from "../scripts/tokens.ts";
import { byte } from "../scripts/srgb.ts";
import { isTypePath, pixelsPerRem, type Color, type Dimension, type Duration, type Shadow, type Token } from "../scripts/values.ts";
import { kotlinName, namesFor } from "./names.ts";
import { splitByMode, tokenOf } from "./themes.ts";

const packageName = "dev.marzahn.elizabeth";
const schemeClass = "ElizabethScheme";
const shadowClass = "ElizabethShadow";

const imports = [
  "androidx.compose.animation.core.CubicBezierEasing",
  "androidx.compose.runtime.Immutable",
  "androidx.compose.ui.graphics.Color",
  "androidx.compose.ui.text.font.FontWeight",
  "androidx.compose.ui.unit.Dp",
  "androidx.compose.ui.unit.TextUnit",
  "androidx.compose.ui.unit.dp",
  "androidx.compose.ui.unit.sp",
  "kotlin.time.Duration",
  "kotlin.time.Duration.Companion.milliseconds",
];

function literal(value: number): string {
  const text = String(Number(value.toFixed(6)));
  return value < 0 ? `(${text})` : text;
}

function float(value: number): string {
  const text = `${String(Number(value.toFixed(6)))}f`;
  return value < 0 ? `(${text})` : text;
}

function color({ components, alpha }: Color): string {
  const bytes = [alpha, ...components].map((channel) => byte(channel).toString(16).padStart(2, "0"));
  return `Color(0x${bytes.join("").toUpperCase()})`;
}

function pixels({ value, unit }: Dimension): number {
  return unit === "rem" ? value * pixelsPerRem : value;
}

function dp(value: Dimension): string {
  return `${literal(pixels(value))}.dp`;
}

function milliseconds({ value, unit }: Duration): string {
  return `${literal(unit === "s" ? value * 1000 : value)}.milliseconds`;
}

function shadowLayer(layer: Shadow): string {
  const geometry = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(dp).join(", ");
  return `${shadowClass}(${color(layer.color)}, ${geometry}, inset = ${layer.inset})`;
}

function kotlinType(path: string, token: Token): string {
  switch (token.type) {
    case "color":
      return "Color";
    case "dimension":
      return isTypePath(path) ? "TextUnit" : "Dp";
    case "duration":
      return "Duration";
    case "cubicBezier":
      return "CubicBezierEasing";
    case "fontFamily":
      return "List<String>";
    case "fontWeight":
      return "FontWeight";
    case "number":
      return "Float";
    case "shadow":
      return `List<${shadowClass}>`;
  }
}

function kotlinString(value: string): string {
  const escaped = value.replace(/["\\$\u0000-\u001f]/g, (char) => {
    if (char === "$" || char === '"' || char === "\\") return `\\${char}`;
    return `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`;
  });
  return `"${escaped}"`;
}

function kotlinValue(path: string, token: Token): string {
  switch (token.type) {
    case "color":
      return color(token.value);
    case "dimension":
      return isTypePath(path) ? `${literal(pixels(token.value))}.sp` : dp(token.value);
    case "duration":
      return milliseconds(token.value);
    case "cubicBezier":
      return `CubicBezierEasing(${token.value.map(float).join(", ")})`;
    case "fontFamily":
      return `listOf(${token.value.map(kotlinString).join(", ")})`;
    case "fontWeight":
      return `FontWeight(${Math.round(token.value)})`;
    case "number":
      return float(token.value);
    case "shadow":
      return `listOf(${token.value.map(shadowLayer).join(", ")})`;
  }
}

export function glorianaKotlin(light: Theme, dark: Theme): string {
  namesFor(light.tokens.keys(), kotlinName);
  const { shared, themed } = splitByMode(light, dark);
  const constants = shared.map((path) => {
    const token = tokenOf(light, path);
    return `  val ${kotlinName(path)}: ${kotlinType(path, token)} = ${kotlinValue(path, token)}`;
  });
  const fields = themed.map((path) => `  val ${kotlinName(path)}: ${kotlinType(path, tokenOf(light, path))},`);
  const scheme = (variable: string, theme: Theme) => [
    `val ${variable}: ${schemeClass} = ${schemeClass}(`,
    ...themed.map((path) => `  ${kotlinName(path)} = ${kotlinValue(path, tokenOf(theme, path))},`),
    ")",
  ];
  return [
    `package ${packageName}`,
    "",
    ...imports.map((path) => `import ${path}`),
    "",
    "@Immutable",
    `data class ${shadowClass}(`,
    "  val color: Color,",
    "  val offsetX: Dp,",
    "  val offsetY: Dp,",
    "  val blur: Dp,",
    "  val spread: Dp,",
    "  val inset: Boolean,",
    ")",
    "",
    "object ElizabethTokens {",
    ...constants,
    "}",
    "",
    "@Immutable",
    `class ${schemeClass}(`,
    ...fields,
    ")",
    "",
    ...scheme("ElizabethLight", light),
    "",
    ...scheme("ElizabethDark", dark),
    "",
  ].join("\n");
}
