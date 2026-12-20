import { describe, loadPairs, measure } from "./contrast.ts";
import { render } from "./outputs.ts";
import { hardCodedReferenceValues } from "./reference-sources.ts";
import { fail, projectRoot } from "./report.ts";
import { loadThemes } from "./tokens.ts";

const failed = "The check failed";
const root = projectRoot();

const [themes, pairs] = await Promise.all([loadThemes(root), loadPairs(root)]);
if (!themes.ok || !pairs.ok) {
  fail(failed, [...(themes.ok ? [] : themes.problems), ...(pairs.ok ? [] : pairs.problems)]);
}

const measurements = measure(themes.value, pairs.value);
if (!measurements.ok) fail(failed, measurements.problems);
if (measurements.value.length > 0) console.log("Contrast:");
for (const measurement of measurements.value) console.log(`  ${describe(measurement)}`);

const outputs = await render(root, themes.value);
if (!outputs.ok) fail(failed, outputs.problems);

const problems = [
  ...measurements.value.filter((measurement) => !measurement.passes).map(describe),
  ...(await outputs.value.findDrift()),
  ...(await hardCodedReferenceValues(root, themes.value)),
];
if (problems.length > 0) fail(failed, problems);

const tokenCount = themes.value[0]?.tokens.size ?? 0;
console.log(
  `\nThe check passed: ${tokenCount} tokens in ${themes.value.length} themes, ` +
    `${measurements.value.length} contrast measurements, ${outputs.value.paths.length} outputs up to date.`,
);
