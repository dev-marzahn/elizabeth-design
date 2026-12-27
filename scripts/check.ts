import { describe, loadPairs, measure } from "./contrast.ts";
import { render } from "./outputs.ts";
import { hardCodedReferenceValues } from "./reference-sources.ts";
import { runFromCommandLine, type Print } from "./report.ts";
import { loadThemes } from "./tokens.ts";

export async function check(root: string, print: Print): Promise<readonly string[]> {
  const [themes, pairs] = await Promise.all([loadThemes(root), loadPairs(root)]);
  if (!themes.ok || !pairs.ok) {
    return [...(themes.ok ? [] : themes.problems), ...(pairs.ok ? [] : pairs.problems)];
  }

  const measurements = measure(themes.value, pairs.value);
  if (!measurements.ok) return measurements.problems;
  if (measurements.value.length > 0) print("Contrast:");
  for (const measurement of measurements.value) print(`  ${describe(measurement)}`);

  const outputs = await render(root, themes.value);
  if (!outputs.ok) return outputs.problems;

  const problems = [
    ...measurements.value.filter((measurement) => !measurement.passes).map(describe),
    ...(await outputs.value.findDrift()),
    ...(await hardCodedReferenceValues(root, themes.value)),
  ];
  if (problems.length > 0) return problems;

  const tokenCount = themes.value[0]?.tokens.size ?? 0;
  print(
    `\nThe check passed: ${tokenCount} tokens in ${themes.value.length} themes, ` +
      `${measurements.value.length} contrast measurements, ${outputs.value.paths.length} outputs up to date.`,
  );
  return [];
}

if (import.meta.main) await runFromCommandLine(check, "The check failed");
