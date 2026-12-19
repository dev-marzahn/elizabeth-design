import { expect, test } from "vite-plus/test";
import { named, oneOf } from "./sampleState.ts";

test("a sample name that is not in the list is refused, not drawn as the first one", () => {
  expect(oneOf(["Rest", "Hover"], "Hover")).toBe("Hover");
  expect(() => oneOf(["Rest", "Hover"], "Hovered")).toThrow("Unknown sample name: Hovered");
});

test.each(["Hovered", "toString", "constructor", "__proto__"])(
  "the sample name %s, missing from the table, is refused",
  (name) => {
    expect(() => named({ Rest: "rest" }, name)).toThrow(`Unknown sample name: ${name}`);
  },
);
