<script setup lang="ts">
import { computed, ref, watch, type PropType } from "vue";
import Avatar from "../../../parts/Avatar.vue";
import IconButton from "../../../parts/IconButton.vue";
import type { Look } from "../../../parts/states.ts";
import StatusLabel from "../../../parts/StatusLabel.vue";
import type { Status } from "../../../parts/statuses.ts";

export interface RowContent {
  readonly name: string;
  readonly excerpt: string;
  readonly status?: Status;
  readonly time?: string;
}

export type Highlight = "on" | "fading";

const props = defineProps({
  row: { type: Object as PropType<RowContent>, required: true },
  look: { type: String as PropType<Look | undefined>, default: undefined },
  disabled: Boolean,
  selected: Boolean,
  highlight: { type: String as PropType<Highlight | null>, default: null },
  removable: Boolean,
});
const emit = defineEmits<{ select: []; remove: []; highlightSettled: [] }>();
const main = ref<HTMLButtonElement | null>(null);

const classes = computed(() => [
  props.look,
  { "is-selected": props.selected, "is-live": props.highlight === "on", "is-fading": props.highlight === "fading" },
]);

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
      class="rp-control rp-bare main"
      :class="classes"
      :disabled="disabled"
      :aria-pressed="selected"
      @click="emit('select')"
      @transitionend="settleHighlight"
      @transitioncancel="settleHighlight"
    >
      <span class="rp-state-layer" />
      <Avatar shape="row" :initial="row.name.charAt(0)" />
      <span class="text">
        <span class="name type-title-medium">{{ row.name }}</span>
        <span class="excerpt type-body-medium">{{ row.excerpt }}</span>
      </span>
      <StatusLabel v-if="row.status" :status="row.status" />
      <span v-if="row.time && !removable" class="time type-label-small">{{ row.time }}</span>
    </button>
    <IconButton
      v-if="removable"
      class="action"
      icon="trash"
      :label="`Remove ${row.name}`"
      :disabled="disabled"
      @click="$emit('remove')"
    />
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
  padding-block: var(--space-6);
  padding-inline: var(--space-12);
  border-radius: var(--radius-brand);
  color: var(--text);
  text-align: start;
}

.removable .main {
  padding-inline-end: calc(var(--control-s) + var(--space-12));
}

.main.is-selected {
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 var(--hairline) var(--accent-ring);
  color: var(--accent-text);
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

.time {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.action {
  position: absolute;
  inset-block: 0;
  inset-inline-end: var(--space-8);
  margin-block: auto;
}
</style>
