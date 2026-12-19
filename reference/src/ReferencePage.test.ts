import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import type { Window as HappyDOMWindow } from "happy-dom";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
import { catalogue, placedEntries } from "./catalogue.ts";
import type { Section } from "./entry.ts";
import ReferencePage from "./ReferencePage.vue";

const Sample = defineComponent({
  props: { size: { type: String, required: true }, variant: { type: String, required: true }, state: { type: String, required: true } },
  setup: (props) => () => h("span", { class: "sample-under-test" }, `${props.size}/${props.variant}/${props.state}`),
});

const LiveCopy = defineComponent({
  setup(_, { expose }) {
    const replays = ref(0);
    expose({ replay: () => (replays.value += 1) });
    return () => h("output", { class: "live-under-test" }, `replayed ${replays.value}`);
  },
});

const section: Section = [
  {
    title: "Actions and inputs",
    entries: [
      {
        id: "chip",
        label: "Chips",
        name: "Chip",
        rule: "A chip shows one choice.",
        sample: Sample,
        sizes: [{ title: "Regular", variants: ["Outline", "Filled"], states: ["Rest", "Pressed"], width: "fixed" }],
        live: { prompt: "Try it", instruction: "Press the chip.", component: LiveCopy, replayable: true },
      },
    ],
  },
];

test("an entry placed in a section shows its variant-by-state grid, a live copy and a working replay", async () => {
  const page = mount(ReferencePage, { props: { groups: section }, attachTo: document.body });

  expect(page.find("h2#chip").text()).toBe("Chip");
  expect(page.findAll("thead th").map((cell) => cell.text())).toEqual(["Rest", "Pressed"]);
  expect(page.findAll("tbody th").map((cell) => cell.text())).toEqual(["Outline", "Filled"]);
  expect(page.findAll(".sample-under-test").map((sample) => sample.text())).toEqual([
    "Regular/Outline/Rest",
    "Regular/Outline/Pressed",
    "Regular/Filled/Rest",
    "Regular/Filled/Pressed",
  ]);
  expect(page.findAll("[inert] .sample-under-test")).toHaveLength(4);

  expect(page.find(".live-under-test").text()).toBe("replayed 0");
  await page.find("button.replay").trigger("click");
  expect(page.find(".live-under-test").text()).toBe("replayed 1");

  page.unmount();
});

test("the top bar's Accent and Mode switches name each theme and apply the one chosen", async () => {
  const page = mount(ReferencePage, { props: { groups: section }, attachTo: document.body });
  const [accent, mode] = page.findAll("[role='radiogroup']").map((group) => group.findAll("[role='radio']"));

  expect([accent, mode].map((radios) => radios?.map((radio) => radio.text()))).toEqual([
    ["Regent", "Gloriana"],
    ["Light", "Dark"],
  ]);
  await accent?.[1]?.trigger("click");
  await mode?.[1]?.trigger("click");
  await nextTick();

  expect(document.documentElement.dataset).toMatchObject({ app: "gloriana", mode: "dark" });
  page.unmount();
});

declare global {
  interface Window {
    readonly happyDOM: HappyDOMWindow["happyDOM"];
  }
}

const defaultScreen = { width: window.innerWidth, touchPoints: navigator.maxTouchPoints };

function onScreen(width: number, touchPoints: number): void {
  window.happyDOM.setViewport({ width });
  window.happyDOM.settings.navigator.maxTouchPoints = touchPoints;
}

afterEach(() => {
  vi.restoreAllMocks();
  onScreen(defaultScreen.width, defaultScreen.touchPoints);
  history.replaceState(null, "", location.pathname);
});

function everythingOverflows(): void {
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return this.clientWidth + 40;
  });
}

async function show(page: VueWrapper, id: string): Promise<void> {
  history.replaceState(null, "", `#${id}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  await flushPromises();
  expect(page.find(`h2#${id}`).exists()).toBe(true);
}

function shownLayout(page: VueWrapper) {
  return {
    rail: page.find(".rail nav").exists(),
    drawer: page.find(".title-row .trigger").exists(),
    density: document.documentElement.dataset["density"],
  };
}

const droppedOnDesktop = ["field-input-select", "panel", "settings-section", "tag-note", "copy-button", "list-group"];

describe.each([1280, 1920])("a desktop %i wide with a mouse", (width) => {
  test("moves the switches below the title when they no longer fit beside it, and keeps the rail", async () => {
    onScreen(width, 0);
    everythingOverflows();
    const page = mount(ReferencePage, { props: { groups: section }, attachTo: document.body });
    await vi.waitFor(() => expect(page.find(".top-bar.stacked").exists()).toBe(true));
    expect(page.findAll(".switches .segmented").map((group) => group.classes("fill"))).toEqual([true, true]);
    expect(shownLayout(page)).toMatchObject({ rail: true, drawer: false });
    page.unmount();
  });

  test("keeps the rail and dense density on the entries whose content once dropped it to the drawer", async () => {
    onScreen(width, 0);
    everythingOverflows();
    const page = mount(ReferencePage, { props: { groups: catalogue }, attachTo: document.body });
    for (const id of droppedOnDesktop) {
      await show(page, id);
      expect({ id, ...shownLayout(page) }).toEqual({ id, rail: true, drawer: false, density: "dense" });
    }
    page.unmount();
  });
});

describe.each([320, 390])("a phone %i wide", (width) => {
  test("shows every entry with the drawer and touch density, and the drawer opens and closes", async () => {
    onScreen(width, 5);
    const page = mount(ReferencePage, { props: { groups: catalogue }, attachTo: document.body });
    await vi.waitFor(() => expect(page.find(".top-bar.stacked").exists()).toBe(true));
    for (const { entry } of placedEntries(catalogue)) {
      await show(page, entry.id);
      expect({ id: entry.id, ...shownLayout(page) }).toEqual({ id: entry.id, rail: false, drawer: true, density: "touch" });
    }
    await page.get(".trigger").trigger("click");
    expect(page.get("dialog").element.open).toBe(true);
    await page.get("dialog button").trigger("click");
    expect(page.get("dialog").element.open).toBe(false);
    page.unmount();
  });
});

test("a touch tablet wide enough for the rail keeps it with touch density", async () => {
  onScreen(1024, 5);
  const page = mount(ReferencePage, { props: { groups: section }, attachTo: document.body });
  expect(shownLayout(page)).toEqual({ rail: true, drawer: false, density: "touch" });
  page.unmount();
});

test("a malformed fragment falls back and grouped links still navigate and focus the destination", async () => {
  const first = section[0]!.entries[0]!;
  const grouped = { ...first, id: "choices", label: "Selection controls", name: "Switch, Checkbox, Radio" };
  history.replaceState(null, "", "#%");
  const page = mount(ReferencePage, { props: { groups: [{ title: "Actions", entries: [first, grouped] }] }, attachTo: document.body });
  expect(page.get("h2#chip").text()).toBe("Chip");
  expect(page.get('a[href="#choices"]').text()).toBe("Selection controls");
  for (const [hash, entry] of [["#choices", grouped], ["#%", first]] as const) {
    history.replaceState(null, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    await nextTick();
    expect(page.get('a[aria-current="page"]').attributes("href")).toBe(`#${entry.id}`);
    expect(page.get(`h2#${entry.id}`).text()).toBe(entry.name);
    expect(document.activeElement).toBe(page.get(`h2#${entry.id}`).element);
  }
  page.unmount();
});
