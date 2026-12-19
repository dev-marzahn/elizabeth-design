<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Icon from "../../../parts/Icon.vue";
import type { InteractionFlag } from "../../../parts/states.ts";

export interface RowContent {
  readonly name: string;
  readonly excerpt: string;
  readonly status?: string;
  readonly time?: string;
}

export type Highlight = "on" | "fading";

const props = withDefaults(
  defineProps<{
    row: RowContent;
    flags?: readonly InteractionFlag[];
    selected?: boolean;
    highlight?: Highlight | null;
    removable?: boolean;
  }>(),
  { flags: () => [], selected: false, highlight: null, removable: false },
);
const emit = defineEmits<{ select: [nameFrom: DOMRect]; remove: []; highlightSettled: [] }>();
const name = ref<HTMLElement | null>(null);
const main = ref<HTMLButtonElement | null>(null);

const classes = computed(() => [
  ...props.flags,
  { "is-selected": props.selected, "is-live": props.highlight === "on", "is-fading": props.highlight === "fading" },
]);

function select(): void {
  const nameFrom = name.value?.getBoundingClientRect();
  if (nameFrom) emit("select", nameFrom);
}

function settleHighlight(event: TransitionEvent): void {
  if (props.highlight && event.target === event.currentTarget && event.propertyName === "background-color") emit("highlightSettled");
}

function fillTransitionRunning(element: Element): boolean {
  return element.getAnimations().some((animation) => animation instanceof CSSTransition && animation.transitionProperty === "background-color");
}

watch(
  () => props.highlight,
  (phase) => {
    if (phase && main.value && !fillTransitionRunning(main.value)) emit("highlightSettled");
  },
  { flush: "post" },
);
</script>

<template>
  <div class="list-row" :class="{ removable }">
    <button
      ref="main"
      type="button"
      class="rp-control rp-fills main"
      :class="classes"
      :aria-pressed="selected"
      @click="select"
      @transitionend="settleHighlight"
      @transitioncancel="settleHighlight"
    >
      <span class="avatar type-title-small" aria-hidden="true">{{ row.name.charAt(0) }}</span>
      <span class="text">
        <span ref="name" class="name type-title-medium">{{ row.name }}</span>
        <span class="excerpt type-body-medium">{{ row.excerpt }}</span>
      </span>
      <span v-if="row.status" class="status type-label-medium">{{ row.status }}</span>
      <span v-if="row.time && !removable" class="time type-label-small">{{ row.time }}</span>
    </button>
    <button
      v-if="removable"
      type="button"
      class="rp-control rp-fills action"
      :class="{ 'is-disabled': flags.includes('is-disabled') }"
      :aria-label="`Remove ${row.name}`"
      @click="$emit('remove')"
    >
      <Icon name="trash" size="small" />
    </button>
  </div>
</template>

<style scoped>
.list-row {
  position: relative;
  display: grid;
}

.main {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  min-block-size: var(--list-row);
  padding-block: var(--space-8);
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  background: transparent;
  color: var(--text);
  text-align: start;
}

.removable .main {
  padding-inline-end: calc(var(--target) + var(--space-12));
}

.main.is-selected,
.main.is-selected:hover,
.main.is-selected:active {
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 var(--hairline) var(--accent-ring);
}

.main.is-live:not(.is-selected) {
  background: var(--accent-soft);
}

.main.is-live.is-selected {
  background: var(--surface-3);
}

.main.is-fading {
  transition: background-color var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.main::after {
  content: "";
  position: absolute;
  inset-block: var(--space-8);
  inset-inline-start: 0;
  inline-size: var(--space-4);
  border-start-end-radius: var(--radius-pill);
  border-end-end-radius: var(--radius-pill);
  background: var(--accent);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.main.is-selected::after {
  opacity: 1;
}

.avatar {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: var(--avatar);
  block-size: var(--avatar);
  border-radius: var(--radius-pill);
  background: var(--surface-3);
  color: var(--text);
}

.text {
  display: grid;
  flex: 1;
  min-inline-size: 0;
}

.name,
.excerpt {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name {
  font-family: var(--font-display);
}

.excerpt {
  color: var(--text-muted);
}

.status {
  color: var(--info-text);
}

.time {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.action {
  position: absolute;
  inset-block: 0;
  inset-inline-end: var(--space-8);
  display: grid;
  place-items: center;
  inline-size: var(--target);
  block-size: var(--target);
  margin-block: auto;
  border: none;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-muted);
}
</style>
