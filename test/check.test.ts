import { afterEach, expect, test } from "bun:test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check } from "../scripts/check.ts";
import { generate } from "../scripts/generate.ts";

const fixture = join(import.meta.dir, "fixtures/valid");
const projects: string[] = [];

function copyOfFixture(): string {
  const project = mkdtempSync(join(tmpdir(), "elizabeth-design-"));
  projects.push(project);
  cpSync(fixture, project, { recursive: true });
  return project;
}

async function run(command: typeof check | typeof generate, project: string) {
  const printed: string[] = [];
  const problems = await command(project, (line) => printed.push(line));
  return { printed, problems };
}

function edit(project: string, file: string, change: (text: string) => string): void {
  const path = join(project, file);
  writeFileSync(path, change(readFileSync(path, "utf8")));
}

afterEach(() => {
  for (const project of projects.splice(0)) rmSync(project, { recursive: true, force: true });
});

test("adding only a UTF-8 BOM counts as drift", async () => {
  const project = copyOfFixture();
  edit(project, "dist/tokens.txt", (text) => `﻿${text}`);
  expect((await run(check, project)).problems).toEqual([expect.stringContaining("dist/tokens.txt: differs")]);
});

function projectWithHandEditedOutput(): string {
  const project = copyOfFixture();
  edit(project, "dist/tokens.txt", (text) => text.replace('"value":16', '"value":18'));
  return project;
}

test("a hand-edited output makes the check command exit with an error and print the problem", () => {
  const project = projectWithHandEditedOutput();
  const { exitCode, stderr } = Bun.spawnSync(["bun", join(import.meta.dir, "../scripts/check.ts"), project]);
  expect(exitCode).toBe(1);
  expect(stderr.toString()).toContain("dist/tokens.txt: differs from what the generator makes from the tokens");
});

test("regenerating after a hand-edited output and a token edit makes the check pass", async () => {
  const project = projectWithHandEditedOutput();
  edit(project, "tokens/light.json", (text) => text.replace("[0.1, 0.1, 0.1]", "[0.2, 0.2, 0.2]"));
  expect((await run(generate, project)).problems).toEqual([]);
  expect((await run(check, project)).problems).toEqual([]);
});

test("a text colour pair below WCAG AA fails the check, naming the pair and its ratio", async () => {
  const project = copyOfFixture();
  edit(project, "tokens/light.json", (text) => text.replace("[0.1, 0.1, 0.1]", "[0.4667, 0.4667, 0.4667]"));

  const { problems } = await run(check, project);
  expect(problems).toContain("regent light   text    text.primary on surface.base  4.47:1  FAIL, below 4.5:1");
});

test("one dark control below 3:1 fails even when every text pair passes", async () => {
  const project = copyOfFixture();
  edit(project, "tokens/gloriana/dark.json", (text) =>
    text.replace("[0.75, 0.68, 0.95]", "[0.1, 0.1, 0.1]").replace("{text.inverse}", "{text.primary}"),
  );
  const { problems } = await run(check, project);
  expect(problems.filter((problem) => problem.includes("FAIL"))).toEqual([
    "gloriana dark  control fill on surface.base  1.00:1  FAIL, below 3:1",
  ]);
});

test("a pair on a translucent background is measured over the layer it names", async () => {
  const project = copyOfFixture();
  const veil = `"veil": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.6 } },\n  "surface": {`;
  for (const mode of ["light", "dark"]) edit(project, `tokens/${mode}.json`, (text) => text.replace('"surface": {', veil));
  const pairs = (base: string) => (text: string) =>
    text.replace("\n]", `,\n  { "foreground": "text.inverse", "background": "veil",${base} "role": "text" }\n]`);

  edit(project, "tokens/contrast.json", pairs(""));
  const unlayered = await run(check, project);
  expect(unlayered.problems).toEqual([
    expect.stringContaining(`veil is translucent, so its contrast depends on what lies under it; name what lies under it with "over"`),
  ]);

  edit(project, "tokens/contrast.json", (text) => text.replace('"background": "veil",', '"background": "veil", "over": "text.inverse",'));
  const layered = await run(check, project);
  expect(layered.printed).toContain("  regent light   text    text.inverse on veil over text.inverse  5.74:1  ok");
});

test("an accent token only one app defines fails the check", async () => {
  const project = copyOfFixture();
  edit(project, "tokens/regent/dark.json", (text) =>
    text.replace('"accent": {', '"accent": {\n    "hover": { "$type": "color", "$value": "{text.primary}" },'),
  );

  const { problems } = await run(check, project);
  expect(problems).toEqual([expect.stringContaining("accent.hover: missing in regent light, gloriana light, gloriana dark")]);
});
