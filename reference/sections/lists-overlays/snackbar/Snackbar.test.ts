import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import Snackbar from "./Snackbar.vue";

const timeout = 4000;

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.useFakeTimers();
  document.documentElement.style.setProperty("--motion-snackbar-timeout", `${timeout}ms`);
});

afterEach(() => {
  vi.useRealTimers();
  document.documentElement.style.removeProperty("--motion-snackbar-timeout");
});

test("a snackbar without an action dismisses itself after the timeout", () => {
  const snackbar = mount(Snackbar, { props: { message: "Draft saved" } });

  vi.advanceTimersByTime(timeout - 1);
  expect(snackbar.emitted("dismiss")).toBeUndefined();
  vi.advanceTimersByTime(1);
  expect(snackbar.emitted("dismiss")).toHaveLength(1);
});

test("a snackbar with an action stays until it is used or dismissed", () => {
  const snackbar = mount(Snackbar, { props: { message: "Archived Margaret", action: "Undo" } });

  vi.advanceTimersByTime(timeout * 3);
  expect(snackbar.emitted("dismiss")).toBeUndefined();
});

test.each([
  ["hovered", "pointerenter", "pointerleave"],
  ["focused", "focusin", "focusout"],
] as const)("the timeout waits while the snackbar is %s and restarts after", async (_, hold, release) => {
  const snackbar = mount(Snackbar, { props: { message: "Draft saved" } });

  vi.advanceTimersByTime(timeout - 1);
  await snackbar.trigger(hold);
  vi.advanceTimersByTime(timeout * 3);
  expect(snackbar.emitted("dismiss")).toBeUndefined();

  await snackbar.trigger(release);
  vi.advanceTimersByTime(timeout - 1);
  expect(snackbar.emitted("dismiss")).toBeUndefined();
  vi.advanceTimersByTime(1);
  expect(snackbar.emitted("dismiss")).toHaveLength(1);
});
