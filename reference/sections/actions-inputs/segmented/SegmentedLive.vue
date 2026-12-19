<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import Icon from "../../../parts/Icon.vue";
import { belowFromStart, placementOf, type MenuPlacement } from "../../../parts/placement.ts";
import FilterChip from "./FilterChip.vue";
import Segmented from "../../../parts/Segmented.vue";
import { following, periods } from "./segments.ts";

const period = ref("Week");
const starred = ref(false);
const owners = ["Anyone", "Ada", "Grace"] as const;
const owner = ref<(typeof owners)[number]>("Anyone");
const picking = ref(false);
const anchor = ref<HTMLElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const placement = ref<MenuPlacement>(belowFromStart);
const ownerLabel = computed(() => (owner.value === "Anyone" ? "Owner" : `Owner: ${owner.value}`));

function replay(): void {
  period.value = following(periods, period.value);
}

function items(): HTMLElement[] {
  return Array.from(menu.value?.querySelectorAll<HTMLElement>("[role='menuitemradio']") ?? []);
}

async function togglePicker(): Promise<void> {
  if (picking.value) {
    picking.value = false;
    return;
  }
  placement.value = belowFromStart;
  picking.value = true;
  await nextTick();
  if (anchor.value && menu.value) placement.value = placementOf(anchor.value, menu.value);
  items()[owners.indexOf(owner.value)]?.focus();
}

function closePicker(): void {
  picking.value = false;
  anchor.value?.querySelector("button")?.focus();
}

function pickOwner(choice: (typeof owners)[number]): void {
  owner.value = choice;
  closePicker();
}

function moveFocus(event: KeyboardEvent): void {
  const all = items();
  const index = all.findIndex((item) => item === event.target);
  const targets: Record<string, number> = {
    ArrowDown: (index + 1) % all.length,
    ArrowUp: (index - 1 + all.length) % all.length,
    Home: 0,
    End: all.length - 1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  all[target]?.focus();
}

function leave(event: FocusEvent): void {
  if (!(event.relatedTarget instanceof Node && anchor.value?.contains(event.relatedTarget))) picking.value = false;
}

defineExpose({ replay });
</script>

<template>
  <div class="ai-live-segments">
    <Segmented v-model="period" caption="Period" :options="periods" />
    <div class="chips">
      <FilterChip icon="star" label="Starred" :on="starred" @click="starred = !starred" />
      <div ref="anchor" class="anchor" @focusout="leave">
        <FilterChip icon="pin" :label="ownerLabel" :on="owner !== 'Anyone'" picker :expanded="picking" @click="togglePicker" />
        <Transition name="rp-overlay">
          <div
            v-if="picking"
            ref="menu"
            class="menu"
            :class="{ above: placement.above, end: placement.end }"
            :style="{ transformOrigin: placement.origin }"
            role="menu"
            aria-label="Owner"
            @keydown="moveFocus"
            @keydown.esc.prevent="closePicker"
          >
            <button
              v-for="choice in owners"
              :key="choice"
              type="button"
              class="rp-control item type-body-large"
              role="menuitemradio"
              :aria-checked="choice === owner"
              @click="pickOwner(choice)"
            >
              {{ choice }}
              <Transition name="rp-fade">
                <span v-if="choice === owner" class="check"><Icon name="check" size="small" /></span>
              </Transition>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-live-segments {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.anchor {
  position: relative;
}

.menu {
  position: absolute;
  z-index: 1;
  inset-block-start: calc(100% + var(--space-4));
  inset-inline-start: 0;
  display: grid;
  padding: var(--space-4);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background-color: var(--surface);
  box-shadow: var(--shadow-elev);
}

.menu.above {
  inset-block: auto calc(100% + var(--space-4));
}

.menu.end {
  inset-inline: auto 0;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  background: none;
  color: var(--text);
  white-space: nowrap;
}

.item:hover {
  background-color: var(--surface-2);
}

.item:active {
  background-color: var(--surface-3);
}

.item[aria-checked="true"] {
  color: var(--accent-text);
}

.check {
  display: grid;
}
</style>
