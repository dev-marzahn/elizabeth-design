import { readFileSync } from "node:fs";
import type { Theme } from "../scripts/tokens.ts";
import { toHex, type Color, type Token } from "../scripts/values.ts";
import { cssValue } from "./css.ts";
import { cssName } from "./names.ts";
import { expressiveSprings, maxTravelPixels } from "./spring.ts";
import { splitByMode, themeOf, tokenOf } from "./themes.ts";

const pageStyle = readFileSync(new URL("./swatches.css", import.meta.url), "utf8");
const player = readFileSync(new URL("./swatches-player.js", import.meta.url), "utf8");

const faces = [
  { token: "font.ui", family: "Inter", weight: 400, style: "normal", file: "inter/web/Inter-Regular.woff2" },
  { token: "font.ui", family: "Inter", weight: 500, style: "normal", file: "inter/web/Inter-Medium.woff2" },
  { token: "font.ui", family: "Inter", weight: 600, style: "normal", file: "inter/web/Inter-SemiBold.woff2" },
  { token: "font.display", family: "Literata", weight: 400, style: "normal", file: "literata/web/Literata-Regular.woff2" },
  { token: "font.display", family: "Literata", weight: 400, style: "italic", file: "literata/web/Literata-Italic.woff2" },
  { token: "font.display", family: "Literata", weight: 700, style: "normal", file: "literata/web/Literata-Bold.woff2" },
  { token: "font.display", family: "Literata", weight: 700, style: "italic", file: "literata/web/Literata-BoldItalic.woff2" },
  { token: "font.mono", family: "JetBrains Mono", weight: 400, style: "normal", file: "jetbrains-mono/web/JetBrainsMono-Regular.woff2" },
] as const;

const sample = "Aa 0123";
const typeSlot = /^type\.([^.]+)\.family$/;
const timedRows = [
  { path: "motion.skeleton-delay", kind: "delay", start: "hidden", final: "shown", label: "Skeleton" },
  { path: "motion.copy-feedback", kind: "feedback", start: "hidden", final: "hidden", label: "Copied" },
  { path: "motion.cursor-half-period", kind: "cursor", start: "shown", final: "hidden", label: "" },
] as const;

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function attributes(values: Readonly<Record<string, string>>): string {
  return Object.entries(values).map(([key, value]) => ` ${key}="${escape(value)}"`).join("");
}

class Lookup {
  constructor(private readonly theme: Theme) {}

  token(path: string): Token {
    return tokenOf(this.theme, path);
  }

  css(path: string): string {
    return cssValue(path, this.token(path));
  }

  number(path: string): number {
    const token = this.token(path);
    if (token.type === "number") return token.value;
    if (token.type === "dimension") return token.value.value;
    if (token.type === "duration") return token.value.unit === "s" ? token.value.value * 1000 : token.value.value;
    throw new Error(`${path}: expected a number, a dimension or a duration`);
  }
}

function declarations(theme: Theme, paths: readonly string[]): string {
  return paths.map((path) => `--${cssName(path)}: ${cssValue(path, tokenOf(theme, path))};`).join(" ");
}

function colorValue(color: Color): string {
  return color.alpha === 1 ? toHex(color) : `${toHex(color)}, alpha ${Number(color.alpha.toFixed(4))}`;
}

function themeTitle(theme: Theme): string {
  const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
  return `${capital(theme.brand)} ${theme.mode}`;
}

function themeClass(theme: Theme): string {
  return `theme-${theme.brand}-${theme.mode}`;
}

function themeStyles(themes: readonly Theme[], themed: readonly string[]): string {
  const rules = themes.map((theme) =>
    `.${themeClass(theme)} { ${declarations(theme, themed)} color-scheme: ${theme.mode}; }`,
  );
  const regentLight = themeOf(themes, "regent", "light");
  const regentDark = themeOf(themes, "regent", "dark");
  return [
    ...rules,
    `:root { ${declarations(regentLight, themed)} }`,
    `@media (prefers-color-scheme: dark) { :root { ${declarations(regentDark, themed)} } html { color-scheme: dark; } }`,
  ].join("\n");
}

function fontFaces(): string {
  return faces
    .map(({ family, weight, style, file }) =>
      `@font-face { font-family: "${family}"; font-weight: ${weight}; font-style: ${style}; font-display: swap; src: url("../fonts/${file}") format("woff2"); }`,
    )
    .join("\n");
}

function colourSection(theme: Theme, colours: readonly string[]): string {
  const rows = colours.map((path) => {
    const token = tokenOf(theme, path);
    if (token.type !== "color") return "";
    return `<li class="swatch"><span class="chip" aria-hidden="true"><span style="background: var(--${cssName(path)})"></span></span>` +
      `<div><code>${escape(path)}</code><span class="value">${escape(colorValue(token.value))}</span></div></li>`;
  });
  return `<section class="theme ${themeClass(theme)}" aria-labelledby="colours-${themeClass(theme)}">` +
    `<h3 id="colours-${themeClass(theme)}">${themeTitle(theme)}</h3><ul class="swatches">${rows.join("")}</ul></section>`;
}

function faceSection(): string {
  const rows = faces.map(({ token, family, weight, style }) =>
    `<div class="specimen"><span style="font-family: &quot;${family}&quot;; font-weight: ${weight}; font-style: ${style}; font-size: 1.75rem; line-height: 2.25rem">${sample}</span>` +
      `<span><code>${token}</code> <span class="value">${family} ${weight}${style === "italic" ? " italic" : ""}</span></span></div>`,
  );
  return `<h3>Faces</h3><div class="specimens">${rows.join("")}</div>`;
}

function typeSlots(lookup: Lookup, paths: readonly string[]): string {
  const slots = paths.flatMap((path) => typeSlot.exec(path)?.[1] ?? []);
  const rows = slots.map((slot) => {
    const at = (part: string) => `type.${slot}.${part}`;
    const metrics = (density: string) => ({
      size: lookup.css(at(`${density}.size`)),
      line: lookup.css(at(`${density}.line-height`)),
    });
    const touch = metrics("touch");
    const dense = metrics("dense");
    const style = (size: string, line: string) =>
      `font-family: ${escape(lookup.css(at("family")))}; font-weight: ${lookup.css(at("weight"))}; ` +
      `letter-spacing: ${lookup.css(at("tracking"))}; font-size: ${size}; line-height: ${line}`;
    const specimen = (label: string, size: string, line: string) =>
      `<span class="sample"><span style="${style(size, line)}">${sample}</span><span class="value">${label} ${size} / ${line}</span></span>`;
    const samples = [specimen("Touch", touch.size, touch.line)];
    if (touch.size !== dense.size || touch.line !== dense.line) samples.push(specimen("Dense", dense.size, dense.line));
    return `<div class="specimen"><code>type.${escape(slot)}</code>` +
      `<span class="value">${escape(lookup.css(at("family")))}, ${lookup.css(at("weight"))}, tracking ${lookup.css(at("tracking"))}</span>` +
      `<div class="samples">${samples.join("")}</div></div>`;
  });
  return `<h3>Slots</h3><div class="specimens">${rows.join("")}</div>`;
}

function bars(lookup: Lookup, paths: readonly string[]): string {
  const rows = paths.map((path) => {
    const value = lookup.css(path);
    const bar = lookup.number(path) === 0
      ? `<span class="bar zero" aria-hidden="true"></span>`
      : `<span class="bar" aria-hidden="true" style="width: ${value}"></span>`;
    return `<li class="bar-row"><span><code>${escape(path)}</code> <span class="value">${value}</span></span>${bar}</li>`;
  });
  return `<ul class="bars">${rows.join("")}</ul>`;
}

function radii(lookup: Lookup, paths: readonly string[]): string {
  const rows = paths.map((path) =>
    `<li class="specimen"><span class="radius-box" aria-hidden="true" style="border-radius: ${lookup.css(path)}"></span>` +
      `<code>${escape(path)}</code><span class="value">${lookup.css(path)}</span></li>`,
  );
  return `<ul class="radii">${rows.join("")}</ul>`;
}

function shadowSection(theme: Theme, shadows: readonly string[]): string {
  const lookup = new Lookup(theme);
  const cards = shadows.map((path) => {
    const warm = path.endsWith(".warm");
    return `<li class="shadow-card${warm ? " warm" : ""}" style="box-shadow: var(--${cssName(path)})">` +
      `<code>${escape(path)}</code><span class="value">${escape(lookup.css(path))}</span></li>`;
  });
  const focus = `<li class="shadow-card focus-sample"><code>focus</code>` +
    `<span class="value">accent, width ${lookup.css("focus.width")}, offset ${lookup.css("focus.offset")}</span></li>`;
  return `<section class="theme ${themeClass(theme)}" aria-labelledby="shadows-${themeClass(theme)}">` +
    `<h3 id="shadows-${themeClass(theme)}">${themeTitle(theme)}</h3><ul class="shadows">${[...cards, focus].join("")}</ul></section>`;
}

function plot(points: string): string {
  return `<svg class="curve" viewBox="-0.1 -0.4 1.2 1.8" preserveAspectRatio="none" aria-hidden="true">` +
    `<line x1="0" y1="1" x2="1" y2="1"></line><line x1="0" y1="0" x2="1" y2="0"></line>${points}</svg>`;
}

function springPoints(positions: readonly number[]): string {
  const points = positions.map((position, index) =>
    `${index / (positions.length - 1)},${Number((1 - position).toFixed(4))}`,
  );
  return `<polyline points="${points.join(" ")}"></polyline>`;
}

type MotionRow = {
  readonly name: string;
  readonly label: string;
  readonly data: Readonly<Record<string, string>>;
  readonly curve: string;
  readonly stage: string;
};

const track = `<div class="track" style="max-width: calc(${maxTravelPixels}px + var(--space-24))"><span class="dot"></span></div>`;

function motionRow({ name, label, data, curve, stage }: MotionRow): string {
  return `<li class="motion-row final"${attributes({ "data-name": name, ...data })}>` +
    `<div><code>${escape(name)}</code><div class="value">${escape(label)}</div></div>${curve}` +
    `<div class="stage"><button type="button" hidden>Play ${escape(name)}</button>${stage}</div></li>`;
}

export function timedAnimation(kind: (typeof timedRows)[number]["kind"], duration: number) {
  if (kind === "cursor") {
    const cursorPeriod = 2 * duration;
    return { opacity: [1, 0, 0], duration: cursorPeriod, easing: "steps(2, end)" };
  }
  return { opacity: kind === "delay" ? [0, 1] : [1, 0], duration, easing: "step-end" };
}

function timedRowsFor(lookup: Lookup): MotionRow[] {
  return timedRows.map(({ path, kind, start, final, label }) => {
    const duration = lookup.number(path);
    const target = kind === "cursor"
      ? `<span class="target cursor" aria-hidden="true"></span>`
      : `<span class="target">${label}</span>`;
    return {
      name: path,
      label: `${duration} ms`,
      data: {
        "data-motion": kind,
        "data-animation": JSON.stringify(timedAnimation(kind, duration)),
        "data-start": start,
        "data-final": final,
      },
      curve: `<span></span>`,
      stage: `<div>${target}</div>`,
    };
  });
}

function springRows(theme: Theme): MotionRow[] {
  return expressiveSprings(theme).map(({ name, spatial, ratio, stiffness, settle, positions, easing, duration }): MotionRow => ({
    name,
    label: `ratio ${ratio}, stiffness ${stiffness}, ${duration} ms, settles within ${settle}${spatial ? " px" : " alpha"}`,
    data: {
      "data-motion": "spring",
      "data-animation": JSON.stringify({ duration, easing }),
      ...(spatial ? {} : { "data-start": "hidden", "data-final": "shown" }),
    },
    curve: plot(springPoints(positions)),
    stage: spatial ? track : `<div><span class="target">Incoming</span></div>`,
  }));
}

function motionSection(theme: Theme): string {
  const rows = [...springRows(theme), ...timedRowsFor(new Lookup(theme))];
  return `<p id="reduced-motion-notice" class="motion-notice" role="status" hidden>Reduced motion is on. Showing final states.</p>` +
    `<ul class="motion-rows">${rows.map(motionRow).join("")}</ul>`;
}

function section(title: string, body: string): string {
  const id = title.toLowerCase();
  return `<section aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${body}</section>`;
}

export function swatchPage(themes: readonly Theme[]): string {
  const light = themeOf(themes, "regent", "light");
  const { shared, themed } = splitByMode(light, themeOf(themes, "regent", "dark"));
  const lookup = new Lookup(light);
  const colours = themed.filter((path) => light.tokens.get(path)?.type === "color");
  const shadows = themed.filter((path) => light.tokens.get(path)?.type === "shadow");
  const within = (prefix: string) => shared.filter((path) => path.startsWith(prefix) && lookup.token(path).type === "dimension");
  const lengths = shared.filter((path) =>
    lookup.token(path).type === "dimension" && !path.startsWith("type.") && !path.startsWith("radius.") &&
      !path.startsWith("space.") && !path.startsWith("motion."),
  );
  const others = shared.filter((path) => lookup.token(path).type === "number" && !path.startsWith("motion."));
  const otherList = others.map((path) => `<li><code>${escape(path)}</code> <span class="value">${lookup.css(path)}</span></li>`);
  const head = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>Elizabeth Design swatches</title>",
    `<style>\n${fontFaces()}\n:root { ${declarations(light, shared)} }\n${pageStyle}\n${themeStyles(themes, themed)}</style>`,
    "</head>",
  ];
  const body = [
    "<body>",
    "<main>",
    "<h1>Elizabeth Design</h1>",
    section("Colours", `<div class="themes">${themes.map((theme) => colourSection(theme, colours)).join("")}</div>`),
    section("Type", faceSection() + typeSlots(lookup, shared)),
    section(
      "Geometry",
      `<h3>Spacing</h3>${bars(lookup, within("space."))}<h3>Dimensions</h3>${bars(lookup, lengths)}` +
        `<h3>Radius</h3>${radii(lookup, within("radius."))}<h3>Other values</h3><ul>${otherList.join("")}</ul>` +
        `<h3>Shadows and focus</h3><div class="themes">${themes.map((theme) => shadowSection(theme, shadows)).join("")}</div>`,
    ),
    section("Motion", motionSection(light)),
    "</main>",
    `<script>\n${player}</script>`,
    "</body>",
    "</html>",
    "",
  ];
  return [...head, ...body].join("\n");
}
