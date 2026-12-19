import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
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
        name: "Chip",
        rule: "A chip shows one choice.",
        sample: Sample,
        sizes: [{ title: "Regular", variants: ["Outline", "Filled"], states: ["Rest", "Pressed"] }],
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

test("only the table overflows beside the rail, so the drawer replaces the rail before stacking", async () => {
  const width = vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return this.matches(".wide .table-box") ? this.clientWidth + 1 : this.clientWidth;
  });
  try {
    const page = mount(ReferencePage, { props: { groups: section }, attachTo: document.body });
    await nextTick();
    await nextTick();
    expect(page.find(".trigger").exists()).toBe(true);
    expect(page.find("table").exists()).toBe(true);
    await page.get(".trigger").trigger("click");
    await page.get("dialog button").trigger("click");
    expect(page.get("dialog").element.open).toBe(false);
    page.unmount();
  } finally {
    width.mockRestore();
  }
});

test("a malformed fragment falls back and grouped links still navigate and focus the destination", async () => {
  const first = section[0]!.entries[0]!;
  const grouped = { ...first, id: "choices", name: "Switch, Checkbox, Radio" };
  history.replaceState(null, "", "#%");
  const page = mount(ReferencePage, { props: { groups: [{ title: "Actions", entries: [first, grouped] }] }, attachTo: document.body });
  expect(page.get("h2#chip").text()).toBe("Chip");
  for (const [hash, id] of [["#choices", "choices"], ["#%", "chip"]] as const) {
    history.replaceState(null, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    await nextTick();
    expect(page.get('a[aria-current="page"]').attributes("href")).toBe(`#${id}`);
    expect(document.activeElement).toBe(page.get(`h2#${id}`).element);
  }
  page.unmount();
  history.replaceState(null, "", location.pathname);
});
