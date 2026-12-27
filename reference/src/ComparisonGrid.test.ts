import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { defineComponent, h, type VNode } from "vue";
import ComparisonGrid from "./ComparisonGrid.vue";
import { scrollsByDesign } from "./fallback.ts";
import type { ComparisonSize, SampleProps } from "./entry.ts";

function sampleDrawing(draw: (props: SampleProps) => VNode) {
  return defineComponent({
    props: { size: { type: String, required: true }, variant: { type: String, required: true }, state: { type: String, required: true } },
    setup: (props) => () => draw(props),
  });
}

const Sample = sampleDrawing((props) => h("span", { class: "drawn" }, `${props.variant}/${props.state}`));

const size: ComparisonSize = { title: "Regular", variants: ["Outline", "Filled"], states: ["Rest", "Hover", "Pressed"], width: "own" };

function boxesWide(widthOf: (element: Element) => number): void {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return new DOMRect(0, 0, widthOf(this), 0);
  });
}

enableAutoUnmount(afterEach);
afterEach(() => vi.restoreAllMocks());

test("a grid whose samples fit their columns stays a table", async () => {
  boxesWide(() => 100);
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await flushPromises();
  expect(grid.find("table").exists()).toBe(true);
  expect(grid.findAll("tbody .drawn")).toHaveLength(6);
});

test("a grid whose samples are wider than any column falls back to one column and still shows every state", async () => {
  boxesWide((element) => (element.matches(".sample > *") ? 300 : 100));
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await flushPromises();
  expect(grid.find(".states").classes()).toContain("single");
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

function fontOnItsWay(widths: { before: number; after: number }) {
  let sampleWidth = widths.before;
  boxesWide((element) => (element.matches(".sample > *") ? sampleWidth : 100));
  const { promise, resolve } = Promise.withResolvers<FontFaceSet>();
  return {
    startLoading() {
      vi.spyOn(document.fonts, "ready", "get").mockReturnValue(promise);
      document.fonts.dispatchEvent(new Event("loading"));
    },
    async arrive() {
      sampleWidth = widths.after;
      resolve(document.fonts);
      await flushPromises();
    },
  };
}

test("a grid settles again once a font that starts loading later has arrived", async () => {
  const font = fontOnItsWay({ before: 100, after: 300 });
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await flushPromises();
  font.startLoading();
  await flushPromises();
  expect(grid.find("table").exists()).toBe(true);
  await font.arrive();
  expect(grid.find("table").exists()).toBe(false);
});

test("a grid mounted while a font is loading starts again from the table once the font has arrived", async () => {
  const font = fontOnItsWay({ before: 300, after: 100 });
  font.startLoading();
  const grid = mount(ComparisonGrid, { props: { size, sample: Sample } });
  await flushPromises();
  expect(grid.find("table").exists()).toBe(false);
  await font.arrive();
  expect(grid.find("table").exists()).toBe(true);
});

test("a nested indicator drawn past the start of its sample forces a wider layout", async () => {
  const Indicator = sampleDrawing(() => h("div", [h("span", { class: "indicator" }, "650 €")]));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.matches("table .indicator")) return new DOMRect(-28, 0, 60, 26);
    return new DOMRect(0, 0, 100, 40);
  });
  const grid = mount(ComparisonGrid, { props: { size, sample: Indicator }, attachTo: document.body });
  await flushPromises();
  expect(grid.get(".states").classes()).toContain("pairs");
});

const clippedName = (text: string) => h("span", { class: "name", style: { overflowX: "hidden" } }, text);
const RowSample = sampleDrawing((props) => h("div", { class: "row" }, [clippedName(`${props.variant}/${props.state}`)]));
const ScrollingSample = sampleDrawing(() => h("pre", { class: scrollsByDesign, style: { overflowX: "auto" } }, [clippedName("a long line")]));
const UnmarkedScrollerSample = sampleDrawing((props) =>
  h("div", { class: "pane", style: { overflowX: "auto", overflowY: "auto" } }, [h("div", { class: "row" }, [clippedName(`${props.variant}/${props.state}`)])]),
);

function namesNeed(width: number, shownIn: (element: Element) => number): void {
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return this.matches(".name") ? width : 0;
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
    return this.matches(".name") ? shownIn(this) : 0;
  });
}

test("a row whose name clips inside a table that fits its samples falls back until every name shows in full", async () => {
  boxesWide(() => 100);
  namesNeed(80, (name) => (name.closest("table") ? 4 : 120));
  const grid = mount(ComparisonGrid, { props: { size, sample: RowSample }, attachTo: document.body });
  await flushPromises();
  expect(grid.find(".states").classes()).toContain("pairs");
  expect(grid.findAll(".name")).toHaveLength(6);
});

test("a grid with one state gives each sample the full width as soon as the table no longer fits", async () => {
  boxesWide(() => 100);
  namesNeed(80, (name) => (name.closest("table") ? 4 : 120));
  const oneState: ComparisonSize = { ...size, states: ["Stopped"] };
  const grid = mount(ComparisonGrid, { props: { size: oneState, sample: RowSample }, attachTo: document.body });
  await flushPromises();
  expect(grid.findAll(".states").map((states) => states.classes("single"))).toEqual([true, true]);
});

test("a name that clips inside a scroller not marked to scroll by design still makes the grid fall back", async () => {
  boxesWide(() => 100);
  namesNeed(80, (name) => (name.closest("table") ? 4 : 120));
  const grid = mount(ComparisonGrid, { props: { size, sample: UnmarkedScrollerSample }, attachTo: document.body });
  await flushPromises();
  expect(grid.find(".states").classes()).toContain("pairs");
});

test("a line that scrolls inside its sample by design keeps the table", async () => {
  boxesWide(() => 100);
  namesNeed(80, () => 4);
  const grid = mount(ComparisonGrid, { props: { size, sample: ScrollingSample }, attachTo: document.body });
  await flushPromises();
  expect(grid.find("table").exists()).toBe(true);
});
