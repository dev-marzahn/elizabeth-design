export const faces = [
  { token: "font.ui", family: "Inter", weight: 400, style: "normal", file: "inter/web/Inter-Regular.woff2" },
  { token: "font.ui", family: "Inter", weight: 500, style: "normal", file: "inter/web/Inter-Medium.woff2" },
  { token: "font.ui", family: "Inter", weight: 600, style: "normal", file: "inter/web/Inter-SemiBold.woff2" },
  { token: "font.display", family: "Literata", weight: 400, style: "normal", file: "literata/web/Literata-Regular.woff2" },
  { token: "font.display", family: "Literata", weight: 400, style: "italic", file: "literata/web/Literata-Italic.woff2" },
  { token: "font.display", family: "Literata", weight: 700, style: "normal", file: "literata/web/Literata-Bold.woff2" },
  { token: "font.display", family: "Literata", weight: 700, style: "italic", file: "literata/web/Literata-BoldItalic.woff2" },
  { token: "font.mono", family: "JetBrains Mono", weight: 400, style: "normal", file: "jetbrains-mono/web/JetBrainsMono-Regular.woff2" },
] as const;

export function fontFaces(fontsUrl: string): string {
  return faces
    .map(({ family, weight, style, file }) =>
      `@font-face { font-family: "${family}"; font-weight: ${weight}; font-style: ${style}; font-display: swap; src: url("${fontsUrl}/${file}") format("woff2"); }`,
    )
    .join("\n");
}
