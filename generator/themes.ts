import type { Brand, Mode, Theme } from "../scripts/tokens.ts";
import type { Token } from "../scripts/values.ts";

export function tokenOf(theme: Theme, path: string): Token {
  const token = theme.tokens.get(path);
  if (!token) throw new Error(`${path}: missing in ${theme.brand} ${theme.mode}`);
  return token;
}

export function themeOf(themes: readonly Theme[], brand: Brand, mode: Mode): Theme {
  const theme = themes.find((candidate) => candidate.brand === brand && candidate.mode === mode);
  if (!theme) throw new Error(`no ${brand} ${mode} theme to generate from`);
  return theme;
}

export function sameValue(left: Token | undefined, right: Token | undefined): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function isThemed(token: Token): boolean {
  return token.type === "color" || token.type === "shadow";
}

export function splitByMode(light: Theme, dark: Theme): { shared: string[]; themed: string[] } {
  const shared: string[] = [];
  const themed: string[] = [];
  for (const [path, token] of light.tokens) {
    if (isThemed(token)) themed.push(path);
    else if (sameValue(token, dark.tokens.get(path))) shared.push(path);
    else throw new Error(`${path}: only colours and shadows can differ between light and dark`);
  }
  return { shared, themed };
}
