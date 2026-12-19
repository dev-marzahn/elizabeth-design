import { expect, test } from "bun:test";
import { timedAnimation } from "../generator/swatches.ts";
import { generated } from "./generated.ts";

const css = generated("dist/regent.css");
const page = generated("dist/swatches.html");

for (const [name, output] of Object.entries({ Regent: css, Swatches: page })) {
  test(`${name} headline dimensions scale with the root font`, () => {
    const dimensions = output.match(/--type-headline-large-(?:tracking|touch-size|touch-line-height): [^;]+;/g);
    expect(dimensions?.sort()).toEqual([
      "--type-headline-large-touch-line-height: 2.25rem;",
      "--type-headline-large-touch-size: 1.875rem;",
      "--type-headline-large-tracking: -0.0375rem;",
    ]);
  });
}

test("the headline specimen uses scalable tracking, size and line height", () => {
  const specimen = page.split("<code>type.headlineLarge</code>")[1]?.split("Aa 0123")[0];
  expect(specimen).toContain("letter-spacing: -0.0375rem; font-size: 1.875rem; line-height: 2.25rem");
});

test("swatches play the CSS springs with overshoot only on spatial motion", () => {
  expect(page.match(/data-motion="spring"/g)).toHaveLength(6);
  for (const family of ["spatial", "effects"]) {
    for (const speed of ["fast", "default", "slow"]) {
      const prefix = `--motion-${family}-${speed}`;
      const easing = css.split(`${prefix}-easing: `)[1]?.split(";")[0] ?? "";
      const duration = Number(css.split(`${prefix}-duration: `)[1]?.split("ms;")[0]);
      expect(easing).toMatch(/^linear\(0, .+, 1\)$/);
      const samples = easing.slice(7, -1).split(", ").map(Number);
      expect(Math.max(...samples) > 1).toBe(family === "spatial");
      expect(duration).toBeCloseTo((samples.length - 1) * 1000 / 120, 2);
      const row = page.split(`data-name="motion.${family}.${speed}"`)[1]?.split("</li>")[0];
      expect(row).toContain(JSON.stringify({ duration, easing }).replaceAll('"', "&quot;"));
      expect(row).toContain(family === "spatial" ? 'class="dot"' : 'class="target"');
    }
  }
});

test("the cursor is fully on at 250 ms and steps off at 500 ms", () => {
  const animation = timedAnimation("cursor", 500);
  const encoded = JSON.stringify(animation).replaceAll('"', "&quot;");
  expect(page).toContain(`data-motion="cursor" data-animation="${encoded}"`);
  expect(animation.duration).toBe(1000);
  expect(animation.easing).toBe("steps(2, end)");
  expect(animation.opacity).toHaveLength(3);
  const opacityAt = (ms: number) => animation.opacity[Math.floor(2 * ms / animation.duration)];
  expect(opacityAt(250)).toBe(1);
  expect(opacityAt(499)).toBe(1);
  expect(opacityAt(500)).toBe(0);
  expect(opacityAt(1000)).toBe(0);
});
