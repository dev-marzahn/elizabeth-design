import { join } from "node:path";
import { isRecord, isTokenType, parseToken, type Token, type TokenType } from "./values.ts";

export const brands = ["regent", "gloriana"] as const;
export const modes = ["light", "dark"] as const;
export type Brand = (typeof brands)[number];
export type Mode = (typeof modes)[number];

export type Theme = {
  readonly brand: Brand;
  readonly mode: Mode;
  readonly tokens: ReadonlyMap<string, Token>;
};

export type Generate = (themes: readonly Theme[]) => ReadonlyMap<string, string>;

export type Checked<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly problems: readonly string[] };

const sharedFile = "tokens/shared.json";
type RawToken = { readonly file: string; readonly type: TokenType; readonly value: unknown };
type RawTokens = ReadonlyMap<string, RawToken>;

const accentGroup = "accent";
const metadata = new Map<string, (value: unknown) => boolean>([
  ["$description", (value) => typeof value === "string"],
  ["$extensions", isRecord],
  ["$deprecated", (value) => typeof value === "boolean" || typeof value === "string"],
]);
const tokenKeys = new Set([...metadata.keys(), "$type", "$value"]);

function checkMetadata(file: string, path: readonly string[], node: Record<string, unknown>, problems: string[]): void {
  for (const [key, valid] of metadata) {
    if (Object.hasOwn(node, key) && !valid(node[key])) {
      problems.push(`${file}: ${[...path, key].join(".")}: invalid metadata value`);
    }
  }
}
const forbiddenNameCharacters = /[.{}]/;
const aliasPattern = /^\{([^{}]+)\}$/;

export async function readJson(root: string, file: string, problems: string[]): Promise<unknown> {
  const source = Bun.file(join(root, file));
  if (!(await source.exists())) {
    problems.push(`${file}: missing`);
    return undefined;
  }
  try {
    return await source.json();
  } catch (error) {
    problems.push(`${file}: not valid JSON (${(error as Error).message})`);
    return undefined;
  }
}

function collectTokens(
  file: string,
  group: Record<string, unknown>,
  path: readonly string[],
  tokens: Map<string, RawToken>,
  problems: string[],
): void {
  checkMetadata(file, path, group, problems);
  for (const [name, node] of Object.entries(group)) {
    const at = [...path, name].join(".");
    if (name.startsWith("$")) {
      if (!metadata.has(name)) problems.push(`${file}: ${at}: a group cannot have ${name}; give each token its own $type`);
      continue;
    }
    if (forbiddenNameCharacters.test(name)) {
      problems.push(`${file}: ${at}: a name cannot contain ".", "{" or "}"`);
    } else if (!isRecord(node)) {
      problems.push(`${file}: ${at}: a token or group must be an object`);
    } else if ("$value" in node) {
      checkMetadata(file, [...path, name], node, problems);
      collectToken(file, at, node, tokens, problems);
    } else {
      collectTokens(file, node, [...path, name], tokens, problems);
    }
  }
}

function collectToken(
  file: string,
  path: string,
  node: Record<string, unknown>,
  tokens: Map<string, RawToken>,
  problems: string[],
): void {
  const strayKey = Object.keys(node).find((key) => !tokenKeys.has(key));
  const type = node["$type"];
  if (strayKey !== undefined) {
    problems.push(`${file}: ${path}: a token cannot hold ${strayKey}`);
  } else if (!isTokenType(type)) {
    problems.push(`${file}: ${path}: $type ${JSON.stringify(type)} is not one of the supported types`);
  } else {
    tokens.set(path, { file, type, value: node["$value"] });
  }
}

async function readTokenFile(root: string, file: string, accent = false) {
  const problems: string[] = [];
  const tokens = new Map<string, RawToken>();
  const json = await readJson(root, file, problems);
  if (isRecord(json)) collectTokens(file, json, [], tokens, problems);
  else if (json !== undefined) problems.push(`${file}: must hold a JSON object of token groups`);
  for (const [path, token] of tokens) {
    if (accent && (!path.startsWith(`${accentGroup}.`) || token.type !== "color")) {
      problems.push(`${file}: ${path}: an app's file holds only colours in the accent group`);
    } else if (!accent && path.split(".")[0] === accentGroup) {
      problems.push(`${file}: ${path}: the accent group belongs in an app's file`);
    }
  }
  return { tokens, problems };
}

function merge(sources: readonly RawTokens[], problems: string[]): RawTokens {
  const merged = new Map<string, RawToken>();
  for (const source of sources) {
    for (const [path, token] of source) {
      const earlier = merged.get(path);
      if (earlier) problems.push(`${path}: set in both ${earlier.file} and ${token.file}`);
      else merged.set(path, token);
    }
  }
  for (const [path, token] of merged) {
    for (let dot = path.indexOf("."); dot !== -1; dot = path.indexOf(".", dot + 1)) {
      const prefix = path.slice(0, dot);
      const leaf = merged.get(prefix);
      if (leaf) problems.push(`${prefix}: both a token and a group (${leaf.file}, ${token.file})`);
    }
  }
  return merged;
}

function resolve(
  tokens: RawTokens,
  path: string,
  token: RawToken,
  trail: readonly string[],
): { value: unknown } | { problem: string } {
  const target = typeof token.value === "string" ? aliasPattern.exec(token.value)?.[1] : undefined;
  if (target === undefined) return { value: token.value };
  const referenced = tokens.get(target);
  if (!referenced) return { problem: `${token.file}: ${path}: refers to ${target}, which does not exist` };
  if (token.file !== referenced.file && (token.file === sharedFile || target.startsWith(`${accentGroup}.`))) {
    return { problem: `${token.file}: ${path}: cannot alias ${target} from ${referenced.file}` };
  }
  if (referenced.type !== token.type) {
    return { problem: `${token.file}: ${path}: is a ${token.type} but refers to ${target}, a ${referenced.type}` };
  }
  if (trail.includes(target)) {
    return { problem: `${token.file}: ${path}: refers to itself through ${[...trail, target].join(" → ")}` };
  }
  return resolve(tokens, target, referenced, [...trail, target]);
}

function parseTheme(raw: RawTokens, problems: string[]): Map<string, Token> {
  const tokens = new Map<string, Token>();
  for (const [path, token] of raw) {
    const resolved = resolve(raw, path, token, [path]);
    if ("problem" in resolved) {
      problems.push(resolved.problem);
      continue;
    }
    const parsed = parseToken(token.type, resolved.value);
    if (typeof parsed === "string") problems.push(`${token.file}: ${path}: ${parsed}`);
    else tokens.set(path, parsed);
  }
  return tokens;
}

type ThemeShape = { readonly name: string; readonly raw: RawTokens };

function compareShapes(shapes: readonly ThemeShape[], problems: string[]): void {
  const paths = new Set(shapes.flatMap((shape) => [...shape.raw.keys()]));
  for (const path of paths) {
    const missing = shapes.filter((shape) => !shape.raw.has(path)).map((shape) => shape.name);
    if (missing.length > 0) {
      problems.push(`${path}: missing in ${missing.join(", ")}; every theme needs the same tokens`);
      continue;
    }
    const typed = shapes.map((shape) => `${shape.name}: ${shape.raw.get(path)?.type}`);
    if (new Set(shapes.map((shape) => shape.raw.get(path)?.type)).size > 1) {
      problems.push(`${path}: its $type differs between themes (${typed.join(", ")})`);
    }
  }
}

export async function loadThemes(root: string): Promise<Checked<readonly Theme[]>> {
  const variants = brands.flatMap((brand) => modes.map((mode) => ({ brand, mode })));
  const [shared, light, dark, accents] = await Promise.all([
    readTokenFile(root, sharedFile),
    readTokenFile(root, "tokens/light.json"),
    readTokenFile(root, "tokens/dark.json"),
    Promise.all(variants.map(async ({ brand, mode }) => ({
      brand, mode, source: await readTokenFile(root, `tokens/${brand}/${mode}.json`, true),
    }))),
  ]);
  const byMode = { light, dark };
  const problems = [...shared.problems, ...light.problems, ...dark.problems];
  const shapes = accents.map(({ brand, mode, source }) => {
    problems.push(...source.problems);
    const raw = merge([shared.tokens, byMode[mode].tokens, source.tokens], problems);
    return { name: `${brand} ${mode}`, brand, mode, raw };
  });
  compareShapes(shapes, problems);
  const themes = shapes.map(({ brand, mode, raw }) => ({ brand, mode, tokens: parseTheme(raw, problems) }));

  const unique = [...new Set(problems)];
  return unique.length === 0 ? { ok: true, value: themes } : { ok: false, problems: unique };
}
