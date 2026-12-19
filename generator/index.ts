import type { Generate } from "../scripts/tokens.ts";
import { regentCss } from "./css.ts";
import { glorianaKotlin } from "./kotlin.ts";
import { swatchPage } from "./swatches.ts";
import { themeOf } from "./themes.ts";

export const generate: Generate = (themes) =>
  new Map([
    ["dist/regent.css", regentCss(themeOf(themes, "regent", "light"), themeOf(themes, "regent", "dark"))],
    ["dist/ElizabethTokens.kt", glorianaKotlin(themeOf(themes, "gloriana", "light"), themeOf(themes, "gloriana", "dark"))],
    ["dist/swatches.html", swatchPage(themes)],
  ]);
