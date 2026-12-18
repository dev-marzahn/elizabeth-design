import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { render } from "../scripts/outputs.ts";

let project: string;

beforeEach(async () => {
  project = await mkdtemp(join(tmpdir(), "outputs-"));
});

afterEach(async () => {
  await rm(project, { recursive: true });
});

async function generate(entries: [string, string][]) {
  await Bun.write(join(project, "generator/index.ts"), `export const generate = () => new Map(${JSON.stringify(entries)});`);
  return render(project, []);
}

test.each(["dist", "dist/link"])("a link at %s blocks checks and writes without touching its target", async (path) => {
  const target = join(project, "outside");
  if (path !== "dist") await mkdir(join(project, "dist"));
  await Bun.write(join(target, "notes.txt"), "keep");
  await symlink(target, join(project, path));
  const outputs = await generate([]);
  if (!outputs.ok) throw new Error(outputs.problems.join("\n"));
  await expect(outputs.value.write()).rejects.toThrow(path);
  await expect(outputs.value.findDrift()).rejects.toThrow(path);
  expect(await Bun.file(join(target, "notes.txt")).text()).toBe("keep");
});

test("a first generation creates missing output directories", async () => {
  const outputs = await generate([["dist/css/theme.css", "body {}"]]);
  if (!outputs.ok) throw new Error(outputs.problems.join("\n"));
  expect(await outputs.value.findDrift()).toEqual(["dist/css/theme.css: missing; run `bun run generate`"]);
  await outputs.value.write();
  expect(await outputs.value.findDrift()).toEqual([]);
});

test("an invalid output set leaves the old files intact", async () => {
  const previous = join(project, "dist/a");
  await Bun.write(previous, "original");
  const outputs = await generate([["dist/a", "a"], ["dist/a/b", "b"]]);
  expect(outputs).toEqual({ ok: false, problems: ["generator/index.ts: dist/a cannot be both a file and a directory"] });
  expect(await Bun.file(previous).text()).toBe("original");
});
