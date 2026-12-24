import { $ } from "bun";

const onGitHubActions = process.env.GITHUB_ACTIONS === "true";
const testLimit = onGitHubActions ? 5000 : 2000;
const retryTimeouts = onGitHubActions ? [] : ["--retry.count=1", "--retry.condition=Test timed out"];
const componentTestOptions = [`--testTimeout=${testLimit}`, ...retryTimeouts, "--reporter=default", ...Bun.argv.slice(2)];

const runs = [
  $`bun test --timeout=${testLimit} 2>&1`,
  $`vp test run --root reference ${componentTestOptions} 2>&1`,
];

const results = await Promise.all(runs.map((run) => run.quiet().nothrow()));

for (const { stdout, stderr } of results) {
  await Bun.write(Bun.stdout, stdout);
  await Bun.write(Bun.stderr, stderr);
}

if (results.some(({ exitCode }) => exitCode !== 0)) process.exit(1);
