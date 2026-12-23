import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { $ } from "bun";

const cliffConfig = resolve(import.meta.dir, "../cliff.toml");

test.skipIf(!Bun.which("git-cliff"))("a tag without the v prefix gets its own release notes", async () => {
  const repository = await mkdtemp(join(tmpdir(), "release-notes-"));
  const git = (...args: string[]) =>
    $`git -c user.name=Test -c user.email=test@example.com -c commit.gpgsign=false -c core.hooksPath=/dev/null ${args}`.cwd(repository).quiet();
  try {
    const commitOn = (date: string, message: string) =>
      git("commit", "--allow-empty", "-m", message).env({ ...process.env, GIT_COMMITTER_DATE: date });
    await git("init");
    await commitOn("2026-01-01T00:00:00Z", "feat(tokens): add the first colours");
    await git("tag", "--no-sign", "v100.0.0");
    await commitOn("2026-01-02T00:00:00Z", "fix(generator): restore missing spacing");
    await git("tag", "--no-sign", "100.0.1");
    const notes = await $`git-cliff --config ${cliffConfig} --current`.cwd(repository).quiet().text();
    expect(notes).toContain("## 100.0.1 ");
    expect(notes).toContain("restore missing spacing");
    expect(notes).not.toContain("add the first colours");
  } finally {
    await rm(repository, { recursive: true });
  }
});

test.skipIf(!Bun.which("git-cliff"))("release notes keep breaking changes outside the usual commit types", () => {
  const result = Bun.spawnSync([
    "git-cliff", "--unreleased",
    "--with-commit", "refactor(tokens)!: remove legacy spacing",
    "--with-commit", "chore(tokens): simplify names\n\nBREAKING CHANGE: replace text.primary with text.body",
    "--with-commit", "refactor(tokens): tidy spacing sources",
    "--with-commit", "fix(generator): restore missing spacing",
  ]);
  expect(result.exitCode).toBe(0);
  const notes = result.stdout.toString();
  const breaking = notes.split("### Breaking changes")[1]?.split("### ")[0];
  expect(breaking).toContain("remove legacy spacing");
  expect(breaking).toContain("replace text.primary with text.body");
  expect(notes).not.toContain("tidy spacing sources");
  expect(notes).toContain("restore missing spacing");
});
