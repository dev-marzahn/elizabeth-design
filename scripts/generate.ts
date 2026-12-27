import { render } from "./outputs.ts";
import { runFromCommandLine, type Print } from "./report.ts";
import { loadThemes } from "./tokens.ts";

export async function generate(root: string, print: Print): Promise<readonly string[]> {
  const themes = await loadThemes(root);
  if (!themes.ok) return themes.problems;

  const outputs = await render(root, themes.value);
  if (!outputs.ok) return outputs.problems;

  await outputs.value.write();
  for (const path of outputs.value.paths) print(`wrote ${path}`);
  return [];
}

if (import.meta.main) await runFromCommandLine(generate, "Nothing was generated");
