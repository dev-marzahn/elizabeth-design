import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { nextTick } from "vue";
import ButtonLive from "./button/ButtonLive.vue";
import Select from "./field/Select.vue";
import { ariaShortcut, pressesShortcut, spokenKey } from "../../parts/keys.ts";
import { placementFacing, type Box } from "../../parts/placement.ts";
import SearchInput from "../../parts/SearchInput.vue";
import { projects } from "./search/scope.ts";
import SegmentedLive from "./segmented/SegmentedLive.vue";
import { read, snap, spoken, type Range } from "./slider/range.ts";
import Slider from "./slider/Slider.vue";

const budget: Range = { min: 0, max: 500, step: 25, unit: "€" };

enableAutoUnmount(afterEach);

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

test("a slider names a value outside its range instead of clamping it", () => {
  expect(spoken(650, budget)).toBe("650 €, above the 500 € maximum");
  expect(spoken(-25, budget)).toBe("-25 €, below the 0 € minimum");
  expect(spoken(undefined, budget)).toBe("Not set");
});

test.each([[-25, 0], [650, 1]])("the slider pins the indicator to the nearest end without rewriting %i", (modelValue, end) => {
  const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue } });
  const rail = slider.get<HTMLElement>("[role='slider']");
  expect(rail.element.style.getPropertyValue("--ai-fraction")).toBe(String(end));
  expect(rail.get(".bubble").text()).toBe(`${modelValue} €`);
});

test("a typed slider value snaps to a step inside the range, and unreadable text is refused", () => {
  expect(read("130", budget)).toEqual({ kind: "number", value: 125 });
  expect(read("9000", budget)).toEqual({ kind: "number", value: 500 });
  expect(read(" ", budget)).toEqual({ kind: "unset" });
  expect(read("lots", budget)).toEqual({ kind: "unreadable" });
  expect(snap(0.3, { min: 0, max: 1, step: 0.1, unit: "" })).toBe(0.3);
});

test.each(["251", "lots"])("committing %s leaves the current slider amount visible", async (text) => {
  const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue: 250 } });
  const amount = slider.get("input");
  await amount.setValue(text);
  expect(amount.element.value).toBe("250");
});

test("pressing the current step discards a pending edit", async () => {
  const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue: 250 } });
  const amount = slider.get("input");
  amount.element.value = "125";
  await amount.trigger("input");
  const rail = slider.get("[role='slider']");
  rail.element.setPointerCapture = () => {};
  slider.get(".track").element.getBoundingClientRect = boxAt(10, 280);
  await rail.trigger("pointerdown", { button: 0, pointerId: 1, clientX: 150 });
  expect(amount.element.value).toBe("250");
});

function boxAt(left: number, width: number): () => DOMRect {
  return () => new DOMRect(left, 0, width, 44);
}

test("pressing either end of the visible track picks the minimum or the maximum", async () => {
  const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue: 250 } });
  const rail = slider.get("[role='slider']");
  rail.element.getBoundingClientRect = boxAt(0, 300);
  slider.get(".track").element.getBoundingClientRect = boxAt(10, 280);
  rail.element.setPointerCapture = () => {};

  await rail.trigger("pointerdown", { button: 0, pointerId: 1, clientX: 10 });
  await rail.trigger("pointermove", { pointerId: 1, clientX: 290 });

  expect(slider.emitted("update:modelValue")).toEqual([[0], [500]]);
});

test("the clear button beside a set amount clears the slider and is gone once unset", async () => {
  const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue: 250 } });
  await slider.get("button[aria-label='Clear Budget']").trigger("click");
  expect(slider.emitted("update:modelValue")).toEqual([[undefined]]);
  await slider.setProps({ modelValue: undefined });
  expect(slider.find("button[aria-label='Clear Budget']").exists()).toBe(false);
});

test("Delete or Backspace on a focused slider clears its value", async () => {
  for (const key of ["Delete", "Backspace"]) {
    const slider = mount(Slider, { props: { label: "Budget", range: budget, modelValue: 250 } });
    await slider.get("[role='slider']").trigger("keydown", { key });
    expect(slider.emitted("update:modelValue")).toEqual([[undefined]]);
  }
});

test.each(["ArrowDown", "ArrowUp"])("%s on the owner chip opens and focuses the menu", async (key) => {
  const live = mount(SegmentedLive, { attachTo: document.body });
  const chip = live.get<HTMLButtonElement>("[aria-haspopup]");
  chip.element.focus();
  await chip.trigger("keydown", { key });
  await nextTick();
  expect(chip.attributes("aria-expanded")).toBe("true");
  expect(document.activeElement).toBe(live.get("[role='listbox']").element);
});

test("the owner picker opens above its chip when the room below is too short, growing from the chip", async () => {
  vi.stubGlobal("innerHeight", 400);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 340, 100, 40));
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(160);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(150);
  const live = mount(SegmentedLive, { attachTo: document.body });

  await live.get("[aria-haspopup]").trigger("click");
  await nextTick();

  const menu = live.get("[role='listbox']");
  expect(menu.classes()).toContain("above");
  expect(menu.attributes("style")).toContain("transform-origin: 31.25% 100%");
});

test("a menu aligns to the edge it asks for unless that overflows the viewport, and grows from a point on the anchor", () => {
  const menu = { width: 160, height: 120 };
  const viewport = { width: 800, height: 600 };
  const nearStart: Box = { top: 20, bottom: 60, left: 20, right: 100 };
  const nearEnd: Box = { top: 20, bottom: 60, left: 700, right: 780 };
  const fullWidth: Box = { top: 20, bottom: 60, left: 20, right: 780 };
  const cases = [
    { anchor: nearEnd, rightToLeft: false, align: "start", end: true },
    { anchor: nearStart, rightToLeft: false, align: "start", end: false },
    { anchor: nearStart, rightToLeft: true, align: "start", end: true },
    { anchor: nearEnd, rightToLeft: true, align: "start", end: false },
    { anchor: fullWidth, rightToLeft: false, align: "end", end: true },
    { anchor: fullWidth, rightToLeft: true, align: "end", end: true },
    { anchor: nearStart, rightToLeft: false, align: "end", end: false },
    { anchor: nearEnd, rightToLeft: true, align: "end", end: false },
  ] as const;

  for (const { anchor, rightToLeft, align, end } of cases) {
    const placement = placementFacing(anchor, menu, viewport, rightToLeft, align);
    const hugsRight = end !== rightToLeft;
    const menuLeft = hugsRight ? anchor.right - menu.width : anchor.left;
    const originX = menuLeft + (Number.parseFloat(placement.origin) / 100) * menu.width;

    expect({ rightToLeft, align, end: placement.end }).toEqual({ rightToLeft, align, end });
    expect(menuLeft).toBeGreaterThanOrEqual(0);
    expect(menuLeft + menu.width).toBeLessThanOrEqual(viewport.width);
    expect(originX).toBeGreaterThanOrEqual(anchor.left);
    expect(originX).toBeLessThanOrEqual(anchor.right);
  }
});

test("Escape clears the search first and leaves it on the second press", async () => {
  const search = mount(SearchInput, { props: { scope: projects, modelValue: "launch" }, attachTo: document.body });
  const field = search.get("input");
  field.element.focus();

  await field.trigger("keydown", { key: "Escape" });
  expect(search.emitted("update:modelValue")).toEqual([[""]]);
  await search.setProps({ modelValue: "" });
  expect(document.activeElement).toBe(field.element);

  await field.trigger("keydown", { key: "Escape" });
  expect(document.activeElement).not.toBe(field.element);
});

test("a search shortcut focuses the search from the page but types normally inside another field", async () => {
  const search = mount(SearchInput, { props: { scope: projects, shortcut: ["/"] }, attachTo: document.body });
  const field = search.get("input").element;
  expect(field.getAttribute("aria-keyshortcuts")).toBe("/");

  const other = document.body.appendChild(document.createElement("textarea"));
  other.focus();
  other.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true }));
  expect(document.activeElement).toBe(other);

  other.blur();
  const press = new KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true });
  document.body.dispatchEvent(press);
  expect(document.activeElement).toBe(field);
  expect(press.defaultPrevented).toBe(true);
  await nextTick();
  expect(search.find("kbd").exists()).toBe(false);
});

test("a chord shortcut needs its modifiers and names them for assistive technology", () => {
  const chord = ["⌘", "K"];
  expect(pressesShortcut(new KeyboardEvent("keydown", { key: "k", metaKey: true }), chord)).toBe(true);
  expect(pressesShortcut(new KeyboardEvent("keydown", { key: "k" }), chord)).toBe(false);
  expect(pressesShortcut(new KeyboardEvent("keydown", { key: "k", metaKey: true, ctrlKey: true }), chord)).toBe(false);
  expect(pressesShortcut(new KeyboardEvent("keydown", { key: "/", shiftKey: true }), ["/"])).toBe(true);
  expect(ariaShortcut(chord)).toBe("Meta+K");
  expect(spokenKey("⌘")).toBe("Command");
  expect(spokenKey("K")).toBeUndefined();
});

test("Select opens from the keyboard, moves with the arrows and returns focus on pick", async () => {
  const select = mount(Select, {
    props: { options: ["Europe", "North America", "Asia Pacific"], placeholder: "Choose a region" },
    attachTo: document.body,
  });
  const trigger = select.get("button");

  await trigger.trigger("keydown", { key: "ArrowDown" });
  await nextTick();
  const list = select.get("[role='listbox']");
  expect(document.activeElement).toBe(list.element);

  await list.trigger("keydown", { key: "ArrowDown" });
  await list.trigger("keydown", { key: "Enter" });
  expect(select.emitted("update:modelValue")).toEqual([["North America"]]);
  expect(select.find("[role='listbox']").exists()).toBe(false);
  expect(document.activeElement).toBe(trigger.element);
});

test("Select refuses to open while it loads or has nothing to offer", async () => {
  for (const props of [{ loading: true, options: ["Europe"] }, { options: [] }]) {
    const select = mount(Select, { props: { placeholder: "Choose a region", ...props } });
    await select.get("button").trigger("click");
    expect(select.find("[role='listbox']").exists()).toBe(false);
    expect(select.get("button").attributes("aria-disabled")).toBe("true");
  }
});

test("pressing the live button cancels a replay before its release timer fires", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "300" }));
  const live = mount(ButtonLive, { attachTo: document.body });
  const button = live.get("button");

  live.vm.replay();
  await nextTick();
  expect(button.classes()).toContain("is-pressed");

  await live.trigger("pointerdown");
  expect(button.classes()).not.toContain("is-pressed");
  expect(vi.getTimerCount()).toBe(0);
});
