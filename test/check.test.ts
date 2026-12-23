import { afterEach, expect, test } from "bun:test";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const fixture = join(import.meta.dir, "fixtures/valid");
const projects: string[] = [];

async function copyOfFixture(): Promise<string> {
  const project = await mkdtemp(join(tmpdir(), "elizabeth-design-"));
  projects.push(project);
  await cp(fixture, project, { recursive: true });
  return project;
}

function run(script: "check" | "generate", project: string): { passed: boolean; output: string } {
  const result = Bun.spawnSync(["bun", join(import.meta.dir, `../scripts/${script}.ts`), project]);
  return { passed: result.exitCode === 0, output: `${result.stdout}${result.stderr}` };
}

async function edit(project: string, file: string, change: (text: string) => string): Promise<void> {
  const path = join(project, file);
  await Bun.write(path, change(await Bun.file(path).text()));
}

afterEach(async () => {
  await Promise.all(projects.splice(0).map((project) => rm(project, { recursive: true, force: true })));
});

test("adding only a UTF-8 BOM counts as drift", async () => {
  const project = await copyOfFixture();
  await edit(project, "dist/tokens.txt", (text) => `﻿${text}`);
  expect(run("check", project).output).toContain("dist/tokens.txt: differs");
});

async function projectWithHandEditedOutput(): Promise<string> {
  const project = await copyOfFixture();
  await edit(project, "dist/tokens.txt", (text) => text.replace('"value":16', '"value":18'));
  return project;
}

test("a hand-edited output fails the check", async () => {
  const edited = run("check", await projectWithHandEditedOutput());
  expect(edited.passed).toBe(false);
  expect(edited.output).toContain("dist/tokens.txt: differs from what the generator makes from the tokens");
});

test("regenerating a hand-edited output makes the check pass", async () => {
  const project = await projectWithHandEditedOutput();
  expect(run("generate", project).passed).toBe(true);
  expect(run("check", project).passed).toBe(true);
});

test("a text colour pair below WCAG AA fails the check, naming the pair and its ratio", async () => {
  const project = await copyOfFixture();
  await edit(project, "tokens/light.json", (text) => text.replace("[0.1, 0.1, 0.1]", "[0.4667, 0.4667, 0.4667]"));

  expect(run("generate", project).passed).toBe(true);
  const result = run("check", project);
  expect(result.output).not.toContain("dist/");
  expect(result.passed).toBe(false);
  expect(result.output).toContain("regent light   text    text.primary on surface.base  4.47:1  FAIL, below 4.5:1");
});

test("one dark control below 3:1 fails even when every text pair passes", async () => {
  const project = await copyOfFixture();
  await edit(project, "tokens/gloriana/dark.json", (text) =>
    text.replace("[0.75, 0.68, 0.95]", "[0.1, 0.1, 0.1]").replace("{text.inverse}", "{text.primary}"),
  );
  expect(run("generate", project).passed).toBe(true);
  const result = run("check", project);
  expect(result.output).not.toContain("dist/");
  expect(result.passed).toBe(false);
  expect(result.output).toContain("gloriana dark  control fill on surface.base  1.00:1  FAIL, below 3:1");
  expect(result.output).not.toMatch(/text .*FAIL/);
});

test("a pair on a translucent background is measured over the layer it names", async () => {
  const project = await copyOfFixture();
  const veil = `"veil": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.6 } },\n  "surface": {`;
  for (const mode of ["light", "dark"]) await edit(project, `tokens/${mode}.json`, (text) => text.replace('"surface": {', veil));
  const pairs = (base: string) => (text: string) =>
    text.replace("\n]", `,\n  { "foreground": "text.inverse", "background": "veil",${base} "role": "text" }\n]`);

  await edit(project, "tokens/contrast.json", pairs(""));
  const unlayered = run("check", project);
  expect(unlayered.passed).toBe(false);
  expect(unlayered.output).toContain(`veil is translucent, so its contrast depends on what lies under it; name what lies under it with "over"`);

  await edit(project, "tokens/contrast.json", (text) => text.replace('"background": "veil",', '"background": "veil", "over": "text.inverse",'));
  const layered = run("check", project);
  expect(layered.output).toContain("regent light   text    text.inverse on veil over text.inverse  5.74:1  ok");
});

test("an accent token only one app defines fails the check", async () => {
  const project = await copyOfFixture();
  await edit(project, "tokens/regent/dark.json", (text) =>
    text.replace('"accent": {', '"accent": {\n    "hover": { "$type": "color", "$value": "{text.primary}" },'),
  );

  const result = run("check", project);
  expect(result.passed).toBe(false);
  expect(result.output).toContain("accent.hover: missing in regent light, gloriana light, gloriana dark");
});
