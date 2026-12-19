import { fromOklch, toOklch } from "./oklch.ts";
import { toEightBit } from "./srgb.ts";
import type { Color, Token } from "./values.ts";

const rampLeanHue = 75;
const greyChroma = 0.0005;

function warmth(accent: Color): number {
  return Math.cos(((toOklch(accent.components).hue - rampLeanHue) * Math.PI) / 180);
}

export function chromaShare(rampAccent: Color, appAccent: Color): number {
  return 1 - (warmth(rampAccent) - warmth(appAccent)) / 2;
}

function scaleChroma(neutral: Color, share: number): Color {
  const source = toOklch(neutral.components);
  if (share === 1 || source.chroma < greyChroma) return neutral;
  const [red, green, blue] = fromOklch({ ...source, chroma: source.chroma * share });
  return { components: [toEightBit(red), toEightBit(green), toEightBit(blue)], alpha: neutral.alpha };
}

export function followAccent(token: Token, share: number): Token {
  switch (token.type) {
    case "color":
      return { type: "color", value: scaleChroma(token.value, share) };
    case "shadow":
      return { type: "shadow", value: token.value.map((layer) => ({ ...layer, color: scaleChroma(layer.color, share) })) };
    default:
      return token;
  }
}
