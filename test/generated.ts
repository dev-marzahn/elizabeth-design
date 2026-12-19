import { generate } from "../generator/index.ts";
import { loadThemes } from "../scripts/tokens.ts";

const themes = await loadThemes(`${import.meta.dir}/..`);
if (!themes.ok) throw new Error(themes.problems.join("\n"));
const outputs = generate(themes.value);

export function generated(path: string): string {
  const output = outputs.get(path);
  if (output === undefined) throw new Error(`Missing generated output: ${path}`);
  return output;
}
