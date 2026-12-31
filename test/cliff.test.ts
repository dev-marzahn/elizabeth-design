import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { $ } from "bun";

const cliffConfig = resolve(import.meta.dir, "../cliff.toml");

const twoTaggedCommits = `commit refs/heads/main
mark :1
committer Test <test@example.com> Thu, 01 Jan 2026 00:00:00 +0000
data <<END
feat(tokens): add the first colours
END

reset refs/tags/v100.0.0
from :1

commit refs/heads/main
mark :2
committer Test <test@example.com> Fri, 02 Jan 2026 00:00:00 +0000
data <<END
fix(generator): restore missing spacing
END

reset refs/tags/100.0.1
from :2
`;

test.skipIf(!Bun.which("git-cliff"))("a tag without the v prefix gets its own release notes", async () => {
  const repository = await mkdtemp(join(tmpdir(), "release-notes-"));
  try {
    await $`git init --initial-branch=main`.cwd(repository).quiet();
    await $`git -c fastimport.unpackLimit=0 fast-import --date-format=rfc2822 < ${Buffer.from(twoTaggedCommits)}`.cwd(repository).quiet();
    const notes = await $`git-cliff --offline --config ${cliffConfig} --current`.cwd(repository).quiet().text();
    expect(notes).toContain("## 100.0.1 ");
    expect(notes).toContain("restore missing spacing");
    expect(notes).not.toContain("add the first colours");
  } finally {
    await rm(repository, { recursive: true });
  }
});

test.skipIf(!Bun.which("git-cliff"))("release notes keep breaking changes outside the usual commit types", () => {
  const result = Bun.spawnSync([
    "git-cliff", "--offline", "--unreleased",
    "--with-commit", "refactor(tokens)!: remove legacy spacing",
    "--with-commit", "chore(tokens): simplify names\n\nBREAKING CHANGE: replace text.primary with text.body",
    "--with-commit", "refactor(tokens): tidy spacing sources",
    "--with-commit", "fix(generator): restore missing spacing",
  ]);
  expect(result.exitCode).toBe(0);
  const notes = result.stdout.toString();
  expect(notes).not.toContain("Unreleased");
  const breaking = notes.split("### Breaking changes")[1]?.split("### ")[0];
  expect(breaking).toContain("remove legacy spacing");
  expect(breaking).toContain("replace text.primary with text.body");
  expect(notes).not.toContain("tidy spacing sources");
  expect(notes).toContain("restore missing spacing");
});
