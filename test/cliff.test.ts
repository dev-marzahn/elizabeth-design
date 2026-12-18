import { expect, test } from "bun:test";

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
