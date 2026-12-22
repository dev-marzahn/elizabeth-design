import { mount } from "@vue/test-utils";
import { expect, test } from "vite-plus/test";
import ProgressBar from "./ProgressBar.vue";
import ProgressLive from "./ProgressLive.vue";
import ProgressSample from "./ProgressSample.vue";

const nearLimit = { tone: "warning", word: "Near the limit" } as const;
const overLimit = { tone: "danger", word: "Over the limit" } as const;

test.each([
  { percent: 0, now: "0", text: "0%" },
  { percent: 0.4, now: "0.4", text: "Under 1%" },
  { percent: 99.9, now: "99.9", text: "99%, Near the limit", limit: nearLimit },
  { percent: 100, now: "100", text: "100%" },
  { percent: 100.4, now: "100", text: "101%, Over the limit", limit: overLimit },
])("a bar at $percent% reads $text", ({ percent, limit, now, text }) => {
  const bar = mount(ProgressBar, { props: { label: "Monthly budget", percent, limit } }).get("[role='progressbar']");

  expect(bar.attributes("aria-label")).toBe("Monthly budget");
  expect(bar.attributes("aria-valuenow")).toBe(now);
  expect(bar.attributes("aria-valuetext")).toBe(text);
});

test.each([
  {
    props: { size: "Limits and amounts", variant: "Monthly budget", state: "Amounts €41 of €50" },
    shown: "€41 of €50 · Near the limit",
    read: "€41 of €50, Near the limit",
    now: "82",
  },
  {
    props: { size: "Limits and amounts", variant: "Monthly budget", state: "Limit reached 100%" },
    shown: "100% · Limit reached",
    read: "100%, Limit reached",
    now: "100",
  },
  {
    props: { size: "Limits and amounts", variant: "Monthly budget", state: "Past a limit of zero €5 of €0" },
    shown: "€5 of €0 · Over the limit",
    read: "€5 of €0, Over the limit",
    now: "100",
  },
  { props: { size: "Failed work", variant: "Library import", state: "Stopped at 60%" }, shown: "60%", read: "60%", now: "60" },
])("the $props.state sample reads the value and word it shows", ({ props, shown, read, now }) => {
  const sample = mount(ProgressSample, { props });
  const bar = sample.get("[role='progressbar']");

  expect(sample.get(".value").text()).toBe(shown);
  expect(bar.attributes("aria-label")).toBe(props.variant);
  expect(bar.attributes("aria-valuetext")).toBe(read);
  expect(bar.attributes("aria-valuenow")).toBe(now);
});

test("a missing value reads as not available, without a progress bar role or its last limit's word", () => {
  const progress = mount(ProgressBar, { props: { label: "Monthly budget", percent: undefined, limit: nearLimit } });

  expect(progress.find("[role='progressbar']").exists()).toBe(false);
  expect(progress.get(".rp-visually-hidden").text()).toBe("Monthly budget, Not available");
  expect(progress.text()).not.toContain(nearLimit.word);
});

test("a lost value keeps its last tone", async () => {
  const progress = mount(ProgressBar, { props: { label: "Monthly budget", percent: 82, limit: nearLimit } });

  await progress.setProps({ percent: undefined, limit: undefined });

  expect(progress.classes()).toContain("missing");
  expect(progress.classes()).toContain("rp-tone-warning");
});

test("a first value takes its own tone at once, and only the next value blends from it", async () => {
  const progress = mount(ProgressBar, { props: { label: "Monthly budget", percent: undefined } });

  await progress.setProps({ percent: 82, limit: nearLimit });
  expect(progress.classes()).toContain("rp-tone-warning");
  expect(progress.classes()).toContain("follows-missing");

  await progress.setProps({ percent: 124, limit: overLimit });
  expect(progress.classes()).toContain("rp-tone-danger");
  expect(progress.classes()).not.toContain("follows-missing");
});

test("the live bars announce only a finished import and a move to a worse tone", async () => {
  const live = mount(ProgressLive);
  const [importMore, spendMore] = live.findAll("button");
  const announced = () => live.findAll("[aria-live='polite']").map((region) => region.text());

  expect(announced()).toEqual(["", ""]);
  await importMore?.trigger("click");
  await importMore?.trigger("click");
  await spendMore?.trigger("click");
  expect(announced()).toEqual(["", "Monthly budget, Near the limit"]);
  await importMore?.trigger("click");
  await spendMore?.trigger("click");
  expect(announced()).toEqual(["Import complete", "Monthly budget, Over the limit"]);
  await importMore?.trigger("click");
  await spendMore?.trigger("click");
  expect(announced()).toEqual(["", ""]);
});
