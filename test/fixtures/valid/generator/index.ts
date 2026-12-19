import type { Generate } from "../../../../scripts/tokens.ts";

export const generate: Generate = (themes) => {
  const sections = themes.map((theme) =>
    [`[${theme.brand} ${theme.mode}]`, ...[...theme.tokens].map(([path, token]) => `${path} = ${JSON.stringify(token.value)}`)].join("\n"),
  );
  return new Map([["dist/tokens.txt", `${sections.join("\n\n")}\n`]]);
};
