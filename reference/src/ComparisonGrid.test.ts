import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { defineComponent, h } from "vue";
import ComparisonGrid from "./ComparisonGrid.vue";
import type { ComparisonSize } from "./entry.ts";

const Sample = defineComponent({
  props: { size: { type: String, required: true }, variant: { type: String, required: true }, state: { type: String, required: true } },
  setup: (props) => () => h("span", { class: "drawn" }, `${props.variant}/${props.state}`),
});

const size: ComparisonSize = { title: "Regular", variants: ["Outline", "Filled"], states: ["Rest", "Hover", "Pressed"], width: "own" };

function boxesWide(widthOf: (element: Element) => number): void {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return new DOMRect(0, 0, widthOf(this), 0);
  });
}

afterEach(() => vi.restoreAllMocks());

test("a grid whose samples fit their columns stays a table", async () => {
  boxesWide(() => 100);
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await vi.waitFor(() => expect(grid.find("table").exists()).toBe(true));
  expect(grid.findAll("tbody .drawn")).toHaveLength(6);
});

test("a grid whose samples are wider than any column falls back to one column and still shows every state", async () => {
  boxesWide((element) => (element.matches(".sample > *") ? 300 : 100));
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await vi.waitFor(() => expect(grid.find(".states").classes()).toContain("single"));
  expect(grid.findAll("li").map((item) => item.attributes("aria-label"))).toEqual([
    "Outline, Rest",
    "Outline, Hover",
    "Outline, Pressed",
    "Filled, Rest",
    "Filled, Hover",
    "Filled, Pressed",
  ]);
  expect(grid.findAll(".drawn")).toHaveLength(6);
});
