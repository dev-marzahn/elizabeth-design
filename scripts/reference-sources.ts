import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tokenPropertyNames } from "../reference/build/theme-sheet.ts";
import { findHardCodedValues } from "./reference-guard.ts";
import type { Theme } from "./tokens.ts";

const pageSource = /\.(vue|[cm]?[jt]sx?|css|html?|svg)$/i;
const componentTest = /\.test\.[cm]?[jt]sx?$/i;

function drawsOnThePage(path: string): boolean {
  return pageSource.test(path) && !componentTest.test(path);
}

async function sources(root: string, folder = "reference"): Promise<string[]> {
  const entries = await readdir(join(root, folder), { withFileTypes: true }).catch((error: unknown) => {
    if (folder === "reference" && error instanceof Error && "code" in error && error.code === "ENOENT") return [];
    throw error;
  });
  const paths = await Promise.all(entries.map(entry => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (path === "reference/build" || entry.name === "node_modules") return [];
      return sources(root, path);
    } else if (entry.isFile() && drawsOnThePage(path)) {
      return [path];
    }
    return [];
  }));
  return paths.flat();
}

export async function hardCodedReferenceValues(root: string, themes: readonly Theme[]): Promise<string[]> {
  const paths = (await sources(root)).sort();
  if (!paths.length) return [];
  const files = await Promise.all(paths.map(async path => ({ path, text: await readFile(join(root, path), "utf8") })));
  return findHardCodedValues(files, tokenPropertyNames(themes));
}
