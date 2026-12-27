import { resolve } from "node:path";

export type Print = (line: string) => void;

type Command = (root: string, print: Print) => Promise<readonly string[]>;

export async function runFromCommandLine(command: Command, failureHeading: string): Promise<void> {
  const problems = await command(resolve(Bun.argv[2] ?? "."), console.log);
  if (problems.length === 0) return;
  console.error(`\n${failureHeading}:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
