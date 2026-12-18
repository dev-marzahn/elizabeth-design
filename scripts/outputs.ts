import { lstat, mkdir, mkdtemp, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";
import { pathToFileURL } from "node:url";
import type { Checked, Theme } from "./tokens.ts";

export const outputDirectory = "dist";
const generatorFile = "generator/index.ts";
const regenerateHint = "run `bun run generate`";

export type Outputs = ReadonlyMap<string, string>;

function pathProblem(outputs: Outputs): string | undefined {
  for (const path of outputs.keys()) {
    if (!path.startsWith(`${outputDirectory}/`) || path.endsWith("/") ||
        path.includes("\\") || path.includes("\0") || posix.normalize(path) !== path) {
      return `${path} is not a file under ${outputDirectory}/`;
    }
    for (let parent = posix.dirname(path); parent !== outputDirectory; parent = posix.dirname(parent)) {
      if (outputs.has(parent)) return `${parent} cannot be both a file and a directory`;
    }
  }
}

interface RenderedOutputs {
  paths: readonly string[];
  findDrift(): Promise<readonly string[]>;
  write(): Promise<void>;
}

export async function render(root: string, themes: readonly Theme[]): Promise<Checked<RenderedOutputs>> {
  const module: { generate?: unknown } = await import(pathToFileURL(join(root, generatorFile)).href);
  if (typeof module.generate !== "function") {
    return { ok: false, problems: [`${generatorFile}: must export a generate(themes) function`] };
  }
  const outputs: unknown = module.generate(themes);
  if (!(outputs instanceof Map)) {
    return { ok: false, problems: [`${generatorFile}: generate must return a Map of output paths to file contents`] };
  }
  const checked = new Map<string, string>();
  for (const [path, content] of outputs) {
    if (typeof path !== "string" || typeof content !== "string") {
      return { ok: false, problems: [`${generatorFile}: expected a text path and contents for ${String(path)}`] };
    }
    checked.set(path, content);
  }
  const problem = pathProblem(checked);
  if (problem) return { ok: false, problems: [`${generatorFile}: ${problem}`] };
  return {
    ok: true,
    value: {
      paths: [...checked.keys()],
      findDrift: () => findDrift(root, checked),
      write: () => write(root, checked),
    },
  };
}

async function committedOutputs(root: string): Promise<Set<string> | undefined> {
  const directory = await lstat(join(root, outputDirectory)).catch((error: unknown) => {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  });
  if (!directory) return;
  if (!directory.isDirectory()) throw new Error(`${outputDirectory}: expected a directory, not a file or link`);
  const files = new Set<string>();
  async function visit(path: string): Promise<void> {
    const entries = await readdir(join(root, path), { withFileTypes: true });
    await Promise.all(entries.map(async (entry) => {
      const child = `${path}/${entry.name}`;
      if (entry.isDirectory()) return visit(child);
      if (!entry.isFile()) throw new Error(`${child}: only regular files and directories are allowed`);
      files.add(child);
    }));
  }
  await visit(outputDirectory);
  return files;
}

async function findDrift(root: string, outputs: Outputs): Promise<readonly string[]> {
  const files = await committedOutputs(root) ?? new Set<string>();
  const drift: string[] = [];
  for (const [path, content] of outputs) {
    if (!files.delete(path)) drift.push(`${path}: missing; ${regenerateHint}`);
    else if (!Buffer.from(content).equals(await Bun.file(join(root, path)).bytes())) {
      drift.push(`${path}: differs from what the generator makes from the tokens; ${regenerateHint}`);
    }
  }
  for (const path of [...files].sort()) drift.push(`${path}: not made by the generator; ${regenerateHint}`);
  return drift;
}

async function write(root: string, outputs: Outputs): Promise<void> {
  const previous = await committedOutputs(root);
  const destination = join(root, outputDirectory);
  const staging = await mkdtemp(join(root, ".generate-"));
  const next = join(staging, outputDirectory);
  const backup = join(staging, "previous");
  let needsRecovery = false;
  try {
    await mkdir(next);
    for (const [path, content] of outputs) {
      const file = join(staging, path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, content, { flag: "wx" });
    }
    if (previous) {
      await rename(destination, backup);
      needsRecovery = true;
    }
    try {
      await rename(next, destination);
    } catch (error) {
      if (needsRecovery) await rename(backup, destination);
      needsRecovery = false;
      throw error;
    }
    needsRecovery = false;
  } finally {
    if (!needsRecovery) await rm(staging, { recursive: true });
  }
}
