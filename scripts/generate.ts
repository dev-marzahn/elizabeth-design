import { render } from "./outputs.ts";
import { fail, projectRoot } from "./report.ts";
import { loadThemes } from "./tokens.ts";

const failed = "Nothing was generated";
const root = projectRoot();

const themes = await loadThemes(root);
if (!themes.ok) fail(failed, themes.problems);

const outputs = await render(root, themes.value);
if (!outputs.ok) fail(failed, outputs.problems);

await outputs.value.write();
for (const path of outputs.value.paths) console.log(`wrote ${path}`);
