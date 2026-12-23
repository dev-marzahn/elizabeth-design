import { $ } from "bun";

const onGitHubActions = process.env.GITHUB_ACTIONS === "true";
const testLimit = onGitHubActions ? 5000 : 2000;
const retryTimeoutsAndNameThem = onGitHubActions
  ? []
  : ["--retry.count=1", "--retry.condition=Test timed out", "--reporter=default"];

const runs = [
  $`bun test --timeout=${testLimit} 2>&1`,
  $`vp test run --root reference --testTimeout=${testLimit} ${retryTimeoutsAndNameThem} 2>&1`,
];

const results = await Promise.all(runs.map((run) => run.quiet().nothrow()));

for (const { stdout, stderr } of results) {
  await Bun.write(Bun.stdout, stdout);
  await Bun.write(Bun.stderr, stderr);
}

if (results.some(({ exitCode }) => exitCode !== 0)) process.exit(1);
