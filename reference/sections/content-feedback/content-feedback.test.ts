import { mount } from "@vue/test-utils";
import { expect, test } from "vite-plus/test";
import { nextTick } from "vue";
import { isReplayable } from "../../src/entry.ts";
import contentFeedback from "./index.ts";
import { qualities, qualityRow } from "./settings/rows.ts";
import SettingRow from "./settings/SettingRow.vue";
const entries = contentFeedback.flatMap((group) => group.entries);

const cells = entries.flatMap((entry) =>
  entry.sizes.flatMap((size) =>
    size.variants.flatMap((variant) => size.states.map((state) => ({ entry, props: { size: size.title, variant, state } }))),
  ),
);

const replayableLives = entries.flatMap((entry) => (entry.live?.replayable ? [{ id: entry.id, component: entry.live.component }] : []));

test.each(cells)("$entry.id shows $props.size, $props.variant, $props.state", ({ entry, props }) => {
  const sample = mount(entry.sample, { props });

  expect(sample.element.nodeType).toBe(Node.ELEMENT_NODE);
  sample.unmount();
});

const frozenInteractions = ["is-hover", "is-focus", "is-pressed", "disabled"] as const;

function interactionsShown(button: HTMLButtonElement): string[] {
  return frozenInteractions.filter((interaction) =>
    interaction === "disabled" ? button.disabled : button.classList.contains(interaction),
  );
}

type ButtonInRow = { name: string; shown: Set<string> };

function buttonsByRow(): ButtonInRow[] {
  const byRow = new Map<string, ButtonInRow>();
  for (const { entry, props } of cells) {
    const sample = mount(entry.sample, { props });
    for (const { element: button } of sample.findAll("button")) {
      const name = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
      const key = `${entry.id} · ${props.size} · ${props.variant} · ${name}`;
      const inRow = byRow.get(key) ?? { name, shown: new Set<string>() };
      for (const interaction of interactionsShown(button)) inRow.shown.add(interaction);
      byRow.set(key, inRow);
    }
    sample.unmount();
  }
  return [...byRow.values()];
}

test("every button in the section's grids shows each interaction state within one row of cells", () => {
  const inRows = buttonsByRow();
  const showsEveryStateInOneRow = new Set(
    inRows
      .filter((inRow) => frozenInteractions.every((interaction) => inRow.shown.has(interaction)))
      .map((inRow) => inRow.name),
  );

  expect([...new Set(inRows.map((inRow) => inRow.name))].filter((name) => !showsEveryStateInOneRow.has(name))).toEqual([]);
});

test.each(replayableLives)("$id live copy can replay", ({ component }) => {
  const live = mount(component);

  expect(isReplayable(live.vm)).toBe(true);
  live.unmount();
});

test("a dropdown setting opens its menu from anywhere on the row and returns focus on pick", async () => {
  const setting = mount(SettingRow, {
    props: { ...qualityRow, options: qualities, choice: qualities[1] },
    attachTo: document.body,
  });
  const row = setting.get("button");

  await row.trigger("click");
  await nextTick();
  const menu = setting.get("[role='listbox']");
  expect(row.attributes("aria-expanded")).toBe("true");
  expect(document.activeElement).toBe(menu.element);

  await menu.trigger("keydown", { key: "ArrowDown" });
  await menu.trigger("keydown", { key: "Enter" });
  expect(setting.emitted("update:choice")).toEqual([[qualities[2]]]);
  expect(setting.find("[role='listbox']").exists()).toBe(false);
  expect(document.activeElement).toBe(row.element);
  setting.unmount();
});
