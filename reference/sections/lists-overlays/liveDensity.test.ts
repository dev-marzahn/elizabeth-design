import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, expect, test } from "vite-plus/test";
import section from "./index.ts";
import NavigationLive from "./navigation/NavigationLive.vue";

enableAutoUnmount(afterEach);

const liveEntries = section.flatMap(({ entries }) => entries).flatMap(({ id, live }) => (live ? [{ id, component: live.component }] : []));

test.each(liveEntries)("the live $id example takes its tap areas from the page's density", ({ component }) => {
  expect(mount(component).findAll("[data-density]")).toEqual([]);
});

test("the live navigation bar takes its tap areas from the page's density", async () => {
  const live = mount(NavigationLive);
  await live.findAll("[role='radio']")[1]?.trigger("click");
  expect(live.find("nav[aria-label='Navigation bar']").exists()).toBe(true);
  expect(live.findAll("[data-density]")).toEqual([]);
});
