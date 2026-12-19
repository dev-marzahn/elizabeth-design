<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import IconButton from "../parts/IconButton.vue";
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

interface MenuPlacement {
  readonly above: boolean;
  readonly end: boolean;
  readonly origin: string;
}

const belowFromStart: MenuPlacement = { above: false, end: false, origin: "0% 0%" };
const placement = ref<MenuPlacement>(belowFromStart);

function placementFacing(anchor: HTMLElement, menu: HTMLElement, box: HTMLElement): MenuPlacement {
  const room = anchor.getBoundingClientRect();
  const roomBelow = window.innerHeight - room.bottom;
  const above = menu.offsetHeight > roomBelow && room.top > roomBelow;
  const rightToLeft = getComputedStyle(menu).direction === "rtl";
  const end = rightToLeft ? room.right - menu.offsetWidth < 0 : room.left + menu.offsetWidth > document.documentElement.clientWidth;
  const alignedRight = end !== rightToLeft;
  const menuLeft = alignedRight ? box.offsetWidth - menu.offsetWidth : 0;
  const anchorCentre = anchor.offsetLeft + anchor.offsetWidth / 2 - menuLeft;
  const nearest = Math.min(Math.max(anchorCentre, 0), menu.offsetWidth);
  return { above, end, origin: `${(nearest / menu.offsetWidth) * 100}% ${above ? "100%" : "0%"}` };
}

async function openMenu(focusLast = false): Promise<void> {
  open.value = true;
  await nextTick();
  const anchor = trigger();
  if (anchor && panel.value && host.value) placement.value = placementFacing(anchor, panel.value, host.value);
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
  <div class="live-popover" data-density="dense">
    <div class="toolbar">
      <div ref="host" class="anchor">
        <ActionButton
          :id="triggerId"
          aria-haspopup="menu"
          :aria-expanded="open"
          @click="open ? close(false) : openMenu()"
          @keydown="onTriggerKey"
        >
          Actions
        </ActionButton>
        <Transition name="lo-expand">
          <div
            v-if="open"
            ref="panel"
            class="lo-popover menu"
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
        <IconButton icon="pin" label="Pin to top" :pressed="pinned" @click="pinned = !pinned" />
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
