<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import Button from "../../../parts/Button.vue";
import IconButton from "../../../parts/IconButton.vue";
import { belowFromStart, placementOf, type MenuPlacement } from "../../../parts/placement.ts";
import MenuItem from "./MenuItem.vue";
import { nextIndex, sourceMenu } from "./menu.ts";
import WithTooltip from "./WithTooltip.vue";

const open = ref(false);
const pinned = ref(false);
const outcome = ref("Nothing picked yet");
const host = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const triggerId = useId();
type SourceAction = (typeof sourceMenu)[number];
const outcomes: Record<SourceAction["key"], () => string> = {
  rename: () => "Renaming Margaret",
  pin: () => {
    pinned.value = !pinned.value;
    return pinned.value ? "Pinned to top" : "Unpinned";
  },
  delete: () => "Deleted Margaret",
};

function menuItems(): HTMLElement[] {
  return panel.value ? [...panel.value.querySelectorAll<HTMLElement>("[role^='menuitem']")] : [];
}

function trigger(): HTMLElement | null {
  return document.getElementById(triggerId);
}

const placement = ref<MenuPlacement>(belowFromStart);

async function openMenu(focusLast = false): Promise<void> {
  open.value = true;
  await nextTick();
  const anchor = trigger();
  if (anchor && panel.value) placement.value = placementOf(anchor, panel.value);
  const items = menuItems();
  items[focusLast ? items.length - 1 : 0]?.focus();
}

function close(restoreFocus: boolean): void {
  open.value = false;
  if (restoreFocus) trigger()?.focus();
}

function pick(entry: SourceAction): void {
  outcome.value = outcomes[entry.key]();
  close(true);
}

function onTriggerKey(event: KeyboardEvent): void {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  void openMenu(event.key === "ArrowUp");
}

function onMenuKey(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    close(true);
    return;
  }
  if (event.key === "Tab") {
    close(false);
    return;
  }
  const items = menuItems();
  const target = nextIndex(event.key, items.findIndex((item) => item === document.activeElement), items.length);
  if (target === null) return;
  event.preventDefault();
  items[target]?.focus();
}

function closeOutside(event: PointerEvent): void {
  if (event.target instanceof Node && !host.value?.contains(event.target)) close(false);
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener("pointerdown", closeOutside);
  else document.removeEventListener("pointerdown", closeOutside);
});
onBeforeUnmount(() => document.removeEventListener("pointerdown", closeOutside));
</script>

<template>
  <div class="live-popover">
    <div class="toolbar">
      <div ref="host" class="anchor">
        <Button
          :id="triggerId"
          tone="outlined"
          aria-haspopup="menu"
          :aria-expanded="open"
          @press="open ? close(false) : openMenu()"
          @keydown="onTriggerKey"
        >
          Actions
        </Button>
        <Transition name="rp-overlay">
          <div
            v-if="open"
            ref="panel"
            class="rp-menu menu"
            :class="{ above: placement.above, end: placement.end }"
            :style="{ transformOrigin: placement.origin }"
            role="menu"
            :aria-labelledby="triggerId"
            @keydown="onMenuKey"
          >
            <MenuItem
              v-for="entry in sourceMenu"
              :key="entry.key"
              :icon="entry.icon"
              :label="entry.label"
              :danger="'danger' in entry"
              :checked="entry.key === 'pin' ? pinned : null"
              @pick="pick(entry)"
            />
          </div>
        </Transition>
      </div>
      <WithTooltip text="Pin to top">
        <IconButton icon="pin" label="Pin to top" :on="pinned" @click="pinned = !pinned" />
      </WithTooltip>
    </div>
    <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
  </div>
</template>

<style scoped>
.live-popover {
  display: grid;
  gap: var(--space-12);
  min-block-size: var(--lo-stage-overlay-room-block);
  align-content: start;
  text-align: start;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.anchor {
  position: relative;
}

.menu {
  position: absolute;
  z-index: 2;
  inline-size: max-content;
  max-inline-size: var(--lo-stage-menu-max-inline);
  inset-block-start: calc(100% + var(--space-4));
  inset-inline-start: 0;
}

.menu.above {
  inset-block: auto calc(100% + var(--space-4));
}

.menu.end {
  inset-inline: auto 0;
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}
</style>
