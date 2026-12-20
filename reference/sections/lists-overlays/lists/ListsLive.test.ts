import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import AddButton from "../../../parts/AddButton.vue";
import ListsLive from "./ListsLive.vue";

enableAutoUnmount(afterEach);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("under reduced motion a new source jumps into view instead of scrolling smoothly", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), media: query }));
  const scrolls = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => undefined);
  const live = mount(ListsLive, { attachTo: document.body });

  live.getComponent(AddButton).vm.$emit("press");
  await flushPromises();

  expect(scrolls.mock.calls.map(([options]) => (typeof options === "object" ? options.behavior : undefined))).toEqual(["auto"]);
});
