import { resolve } from "node:path";

export function projectRoot(): string {
  return resolve(Bun.argv[2] ?? ".");
}

export function fail(heading: string, problems: readonly string[]): never {
  console.error(`\n${heading}:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
