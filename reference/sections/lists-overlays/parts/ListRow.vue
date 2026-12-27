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
const time = computed(() => (props.removable ? undefined : props.row.time));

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
  <div class="list-row">
    <div class="parts" :class="{ removable }">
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
        <Avatar class="picture" shape="row" :initial="row.name.charAt(0)" />
        <span class="content">
          <span class="words">
            <span class="name type-title-medium">{{ row.name }}</span>
            <span class="excerpt type-body-medium">{{ row.excerpt }}</span>
          </span>
          <span v-if="row.status || time" class="details">
            <StatusLabel v-if="row.status" :status="row.status" />
            <span v-if="time" class="time type-label-small">{{ time }}</span>
          </span>
        </span>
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
  </div>
</template>

<style scoped>
.parts {
  --words-block: max(
    var(--avatar),
    var(--control-s),
    calc(var(--type-title-medium-line-height) + var(--type-body-medium-line-height))
  );
  display: grid;
  grid-template-rows: minmax(var(--space-6), 1fr) auto minmax(var(--space-6), 1fr);
  min-block-size: var(--list-row);
}

.main {
  display: grid;
  grid-row: 1 / -1;
  grid-column: 1;
  grid-template-rows: subgrid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: var(--space-12);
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

.picture,
.content,
.action {
  grid-row: 2;
}

.picture {
  margin-block: calc((var(--words-block) - var(--avatar)) / 2);
}

.content,
.details {
  display: flex;
  flex-wrap: var(--last-layout-wrap, wrap);
  align-items: center;
  column-gap: var(--space-12);
}

.words {
  display: grid;
  flex: 1 1 max-content;
  align-content: center;
  min-inline-size: min(100%, calc(4.5 * var(--type-title-medium-size)));
  min-block-size: var(--words-block);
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
  contain: inline-size;
  color: var(--text-muted);
}

.time {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.action {
  grid-column: 1;
  align-self: start;
  justify-self: end;
  margin-block: calc((var(--words-block) - var(--control-s)) / 2);
  margin-inline-end: var(--space-8);
}
</style>
