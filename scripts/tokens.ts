import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromaShare, followAccent } from "./neutrals.ts";
import { isRecord, isTokenType, parseToken, type Color, type Token, type TokenType } from "./values.ts";

export const brands = ["regent", "gloriana"] as const;
export const modes = ["light", "dark"] as const;
export type Brand = (typeof brands)[number];
export type Mode = (typeof modes)[number];

const rampApp: Brand = "regent";
const modeOfSharedNeutrals: Mode = "light";

export type Theme = {
  readonly brand: Brand;
  readonly mode: Mode;
  readonly tokens: ReadonlyMap<string, Token>;
};

export type Generate = (themes: readonly Theme[]) => ReadonlyMap<string, string>;

export type Checked<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly problems: readonly string[] };

const sharedFile = "tokens/shared.json";
type Source = "shared" | "mode" | "app";
type RawToken = {
  readonly file: string;
  readonly source: Source;
  readonly type: TokenType;
  readonly value: unknown;
  readonly neutral: boolean;
};
type RawTokens = ReadonlyMap<string, RawToken>;
type CollectedToken = Omit<RawToken, "source">;

const accentPath = "accent.accent";
const accentPrefix = "accent.";
const extensionKey = "elizabeth-design";
const appTypes: ReadonlySet<TokenType> = new Set(["color", "shadow"]);
const metadata = new Map<string, (value: unknown) => boolean>([
  ["$description", (value) => typeof value === "string"],
  ["$extensions", isRecord],
  ["$deprecated", (value) => typeof value === "boolean" || typeof value === "string"],
]);
const tokenKeys = new Set([...metadata.keys(), "$type", "$value"]);

function checkMetadata(file: string, path: readonly string[], node: Record<string, unknown>, problems: string[]): void {
  const extensions = node["$extensions"];
  const ours = isRecord(extensions) ? extensions[extensionKey] : undefined;
  if (ours !== undefined && (!isRecord(ours) || ("neutral" in ours && typeof ours.neutral !== "boolean"))) {
    problems.push(`${file}: ${path.join(".")}: ${extensionKey}.neutral must be boolean`);
  } else if (isRecord(ours) && "neutral" in ours && !("$value" in node)) {
    problems.push(`${file}: ${path.join(".")}: mark a neutral token, not a group`);
  }
  for (const [key, valid] of metadata) {
    if (Object.hasOwn(node, key) && !valid(node[key])) {
      problems.push(`${file}: ${[...path, key].join(".")}: invalid metadata value`);
    }
  }
}
const forbiddenNameCharacters = /[.{}]/;
const aliasPattern = /^\{([^{}]+)\}$/;

export async function readJson(root: string, file: string, problems: string[]): Promise<unknown> {
  const text = await readFile(join(root, file), "utf8").catch((error: unknown) => {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  });
  if (text === undefined) {
    problems.push(`${file}: missing`);
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    problems.push(`${file}: not valid JSON (${(error as Error).message})`);
    return undefined;
  }
}

function collectTokens(
  file: string,
  group: Record<string, unknown>,
  path: readonly string[],
  tokens: Map<string, CollectedToken>,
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
  tokens: Map<string, CollectedToken>,
  problems: string[],
): void {
  const strayKey = Object.keys(node).find((key) => !tokenKeys.has(key));
  const type = node["$type"];
  if (strayKey !== undefined) {
    problems.push(`${file}: ${path}: a token cannot hold ${strayKey}`);
  } else if (!isTokenType(type)) {
    problems.push(`${file}: ${path}: $type ${JSON.stringify(type)} is not one of the supported types`);
  } else {
    tokens.set(path, { file, type, value: node["$value"], neutral: isNeutral(node) });
  }
}

function isNeutral(node: Record<string, unknown>): boolean {
  const extensions = node["$extensions"];
  const ours = isRecord(extensions) ? extensions[extensionKey] : undefined;
  return isRecord(ours) && ours["neutral"] === true;
}

function sourceProblem(path: string, token: CollectedToken, source: Source): string | undefined {
  if (token.neutral && source === "app") return "an app's own colours cannot follow the accent as neutrals";
  if (source === "app" && (!path.startsWith(accentPrefix) || !appTypes.has(token.type))) {
    return "an app's file holds only colours and shadows in the accent group";
  }
  if (source !== "app" && (path === "accent" || path.startsWith(accentPrefix))) return "the accent group belongs in an app's file";
  if (token.neutral && typeof token.value === "string" && aliasPattern.test(token.value)) return "mark the source of a neutral, not its alias";
  if (token.neutral && !appTypes.has(token.type)) return "only a colour or shadow can follow the accent as a neutral";
}

async function readTokenFile(root: string, file: string, source: Source) {
  const problems: string[] = [];
  const collected = new Map<string, CollectedToken>();
  const json = await readJson(root, file, problems);
  if (isRecord(json)) collectTokens(file, json, [], collected, problems);
  else if (json !== undefined) problems.push(`${file}: must hold a JSON object of token groups`);
  const tokens = new Map<string, RawToken>();
  for (const [path, token] of collected) {
    const problem = sourceProblem(path, token, source);
    if (problem) problems.push(`${file}: ${path}: ${problem}`);
    tokens.set(path, { ...token, source });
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

type Resolved = { readonly origin: RawToken; readonly value: unknown };

function resolve(
  tokens: RawTokens,
  path: string,
  token: RawToken,
  trail: readonly string[],
): Resolved | { problem: string } {
  const target = typeof token.value === "string" ? aliasPattern.exec(token.value)?.[1] : undefined;
  if (target === undefined) return { origin: token, value: token.value };
  const referenced = tokens.get(target);
  if (!referenced) return { problem: `${token.file}: ${path}: refers to ${target}, which does not exist` };
  if (token.file !== referenced.file && (token.source === "shared" || referenced.source === "app")) {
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

function springProblem(path: string, token: Token): string | undefined {
  if (path === "motion.settle.bounds") {
    if (token.type !== "dimension" || token.value.value <= 0) return "expected a positive dimension";
  } else if (path === "motion.settle.alpha" || /^motion\.(spatial|effects)\.[^.]+\.(stiffness|damping-ratio)$/.test(path)) {
    if (token.type !== "number" || token.value <= 0) return "expected a positive number";
  }
}

type Follow = (origin: RawToken, token: Token) => Token;

function parseTheme(raw: RawTokens, follow: Follow, problems: string[]): Map<string, Token> {
  const tokens = new Map<string, Token>();
  for (const [path, token] of raw) {
    const resolved = resolve(raw, path, token, [path]);
    if ("problem" in resolved) {
      problems.push(resolved.problem);
      continue;
    }
    const parsed = parseToken(token.type, resolved.value);
    if (typeof parsed === "string") problems.push(`${token.file}: ${path}: ${parsed}`);
    else {
      const name = token.source === "app" ? path.slice(accentPrefix.length) : path;
      if (tokens.has(name)) problems.push(`${token.file}: ${path}: duplicate public name ${name}`);
      const problem = springProblem(path, parsed);
      if (problem) problems.push(`${token.file}: ${path}: ${problem}`);
      tokens.set(name, follow(resolved.origin, parsed));
    }
  }
  return tokens;
}

type ThemeShape = { readonly name: string; readonly brand: Brand; readonly mode: Mode; readonly raw: RawTokens };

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

function accentColor(raw: RawTokens): Color | undefined {
  const token = raw.get(accentPath);
  const resolved = token && resolve(raw, accentPath, token, [accentPath]);
  if (!resolved || "problem" in resolved) return undefined;
  const parsed = parseToken(resolved.origin.type, resolved.value);
  return typeof parsed !== "string" && parsed.type === "color" ? parsed.value : undefined;
}

type Shares = Readonly<Record<Mode, number>>;

function neutralShares(shapes: readonly ThemeShape[], problems: string[]): ReadonlyMap<Brand, Shares> {
  const accents = new Map(shapes.map((shape) => [shape.name, accentColor(shape.raw)]));
  const shareIn = (brand: Brand, mode: Mode) => {
    const ramp = accents.get(`${rampApp} ${mode}`);
    const own = accents.get(`${brand} ${mode}`);
    if (ramp && own) return chromaShare(ramp, own);
    problems.push(`${accentPath}: ${brand} ${mode} needs an accent colour for its neutrals to follow`);
    return 1;
  };
  return new Map(brands.map((brand) => [brand, { light: shareIn(brand, "light"), dark: shareIn(brand, "dark") }]));
}

function followerFor(shares: Shares | undefined, mode: Mode): Follow {
  return (origin, token) => {
    if (!origin.neutral || !shares) return token;
    return followAccent(token, shares[origin.source === "shared" ? modeOfSharedNeutrals : mode]);
  };
}

export async function loadThemes(root: string): Promise<Checked<readonly Theme[]>> {
  const variants = brands.flatMap((brand) => modes.map((mode) => ({ brand, mode })));
  const [shared, light, dark, accents] = await Promise.all([
    readTokenFile(root, sharedFile, "shared"),
    readTokenFile(root, "tokens/light.json", "mode"),
    readTokenFile(root, "tokens/dark.json", "mode"),
    Promise.all(variants.map(async ({ brand, mode }) => ({
      brand, mode, source: await readTokenFile(root, `tokens/${brand}/${mode}.json`, "app"),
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
  const hasNeutrals = shapes.some(({ raw }) => [...raw.values()].some((token) => token.neutral));
  const shares = hasNeutrals ? neutralShares(shapes, problems) : new Map<Brand, Shares>();
  const themes = shapes.map(({ brand, mode, raw }) => ({
    brand, mode, tokens: parseTheme(raw, followerFor(shares.get(brand), mode), problems),
  }));

  const unique = [...new Set(problems)];
  return unique.length === 0 ? { ok: true, value: themes } : { ok: false, problems: unique };
}
