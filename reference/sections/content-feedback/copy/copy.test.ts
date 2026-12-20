import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vite-plus/test";
import CodeBlock from "./CodeBlock.vue";
import CopyValue from "./CopyValue.vue";

afterEach(() => vi.unstubAllGlobals());

function refuseClipboard(): void {
  vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(new Error("Clipboard refused")) } });
}

test.each([
  ["a code block's header copy", () => mount(CodeBlock, { props: { header: true, sunken: false } })],
  ["a mono value's copy", () => mount(CopyValue)],
])("a refused clipboard shows a danger note under %s", async (_, mountCopy) => {
  refuseClipboard();
  const copy = mountCopy();

  await copy.get("button[aria-label='Copy']").trigger("click");
  await flushPromises();

  expect(copy.find("[role='alert']").text()).toContain("Couldn’t copy");
  copy.unmount();
});
