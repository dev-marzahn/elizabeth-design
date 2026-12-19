import { mount } from "@vue/test-utils";
import { expect, test } from "vite-plus/test";
import WorkbenchLive from "./WorkbenchLive.vue";

test("arrow keys in the pane neither move the selection nor open a source", async () => {
  const live = mount(WorkbenchLive, { attachTo: document.body });
  const search = live.get("input[type='search']");
  (search.element as HTMLInputElement).focus();

  for (const key of ["ArrowDown", "ArrowDown", "ArrowUp"]) await search.trigger("keydown", { key });
  for (const row of live.findAll(".rows button").slice(0, 2)) await row.trigger("keydown", { key: "ArrowDown" });

  expect(live.findAll(".rows [aria-pressed='true']")).toHaveLength(0);
  expect(live.find(".detail header").exists()).toBe(false);
  expect(document.activeElement).toBe(search.element);
  live.unmount();
});
