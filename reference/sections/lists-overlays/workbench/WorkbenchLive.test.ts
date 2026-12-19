import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import Segmented from "../../../parts/Segmented.vue";
import WorkbenchLive from "./WorkbenchLive.vue";

enableAutoUnmount(afterEach);
afterEach(() => vi.useRealTimers());

test("arrow keys in the pane neither move the selection nor open a source", async () => {
  const live = mount(WorkbenchLive, { attachTo: document.body });
  const search = live.get("input[type='search']");
  (search.element as HTMLInputElement).focus();

  for (const key of ["ArrowDown", "ArrowDown", "ArrowUp"]) await search.trigger("keydown", { key });
  for (const row of live.findAll(".rows button").slice(0, 2)) await row.trigger("keydown", { key: "ArrowDown" });

  expect(live.findAll(".rows [aria-pressed='true']")).toHaveLength(0);
  expect(live.find(".detail header").exists()).toBe(false);
  expect(document.activeElement).toBe(search.element);
});

async function openNarrowDetail() {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame"] });
  document.documentElement.style.setProperty("--motion-spatial-slow-duration", "500ms");
  const live = mount(WorkbenchLive, { attachTo: document.body, global: { stubs: { transition: false } } });
  live.getComponent(Segmented).vm.$emit("update:modelValue", "narrow");
  await live.vm.$nextTick();
  await live.findAll(".rows button")[0]?.trigger("click");
  await vi.runAllTimersAsync();
  return live;
}

function selectedNames(live: Awaited<ReturnType<typeof openNarrowDetail>>): string[] {
  return live.findAll(".rows [aria-pressed='true'] .name").map((name) => name.text());
}

test("a row tapped while Replay closes the narrow detail stays the one the detail shows", async () => {
  const live = await openNarrowDetail();

  live.vm.replay();
  await live.vm.$nextTick();
  await live.findAll(".rows button")[1]?.trigger("click");
  await vi.runAllTimersAsync();

  expect(live.get(".detail .name").text()).toBe("Ines");
});

test("Replay on the narrow detail moves the selection once the list is back", async () => {
  const live = await openNarrowDetail();

  live.vm.replay();
  await live.vm.$nextTick();
  expect(selectedNames(live)).toEqual(["Margaret"]);
  await vi.runAllTimersAsync();

  expect(selectedNames(live)).toEqual(["Eleanor"]);
});

test("Replay on the narrow detail moves the selection as the layout turns wide, once", async () => {
  const live = await openNarrowDetail();

  live.vm.replay();
  await live.vm.$nextTick();
  live.getComponent(Segmented).vm.$emit("update:modelValue", "wide");
  await live.vm.$nextTick();
  expect(selectedNames(live)).toEqual(["Eleanor"]);
  await vi.runAllTimersAsync();
  expect(selectedNames(live)).toEqual(["Eleanor"]);

  live.getComponent(Segmented).vm.$emit("update:modelValue", "narrow");
  await live.vm.$nextTick();
  await live.findAll(".rows button")[0]?.trigger("click");
  await vi.runAllTimersAsync();
  await live.get(".detail .back").trigger("click");
  await vi.runAllTimersAsync();

  expect(selectedNames(live)).toEqual(["Margaret"]);
});

test("two Replays on the narrow detail move the selection once", async () => {
  const live = await openNarrowDetail();

  live.vm.replay();
  await live.vm.$nextTick();
  live.vm.replay();
  await vi.runAllTimersAsync();

  expect(selectedNames(live)).toEqual(["Eleanor"]);
});
