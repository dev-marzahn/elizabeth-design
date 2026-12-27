<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type PropType } from "vue";
import IconButton from "./IconButton.vue";
import Icon from "./Icon.vue";
import { ariaShortcut, isTextEntry, pressesShortcut, typesText } from "./keys.ts";
import type { Look } from "./states.ts";
import Kbd from "./Kbd.vue";
import { scopeHint, type Scope } from "./search.ts";
import { controlSizeRules, type ControlSize } from "./sizes.ts";

const props = defineProps({
  scope: { type: Object as PropType<Scope>, required: true },
  size: { type: String as PropType<ControlSize>, default: "s" },
  shortcut: { type: Array as PropType<readonly string[] | undefined>, default: undefined },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const query = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | null>(null);
const typing = ref(false);
const hint = computed(() => scopeHint(props.scope));
const focused = computed(() => typing.value || props.look === "is-focus");
const shownShortcut = computed(() => (focused.value ? undefined : props.shortcut));

function clear(): void {
  query.value = "";
  field.value?.focus();
}

function escape(): void {
  if (query.value === "") field.value?.blur();
  else query.value = "";
}

function focusOnShortcut(event: KeyboardEvent): void {
  const shortcut = props.shortcut;
  if (!shortcut || props.disabled || event.defaultPrevented || !pressesShortcut(event, shortcut)) return;
  if (typesText(shortcut) && isTextEntry(event.target)) return;
  field.value?.focus();
  if (document.activeElement === field.value) event.preventDefault();
}

onMounted(() => document.addEventListener("keydown", focusOnShortcut));
onBeforeUnmount(() => document.removeEventListener("keydown", focusOnShortcut));
</script>

<template>
  <label class="rp-control rp-sized rp-field-box search-box type-body-large" :class="[size, look, { 'is-disabled': disabled }]">
    <Icon name="search" :size="controlSizeRules[size].icon" class="glass" />
    <span class="entry">
      <span v-if="!query" class="hint-room" aria-hidden="true">{{ hint }}</span>
      <input
        ref="field"
        v-model="query"
        class="rp-bare-input"
        type="search"
        :aria-label="hint"
        :aria-keyshortcuts="shortcut && ariaShortcut(shortcut)"
        :placeholder="hint"
        :disabled="disabled"
        @focus="typing = true"
        @blur="typing = false"
        @keydown.esc.prevent="escape"
      />
    </span>
    <Transition name="rp-fade" mode="out-in">
      <span v-if="query" key="clear" class="end clear">
        <IconButton icon="close" label="Clear search" size="xs" :disabled="disabled" @click="clear" />
      </span>
      <span v-else-if="shownShortcut" key="shortcut" class="end shortcut"><Kbd :keys="shownShortcut" /></span>
    </Transition>
  </label>
</template>

<style scoped>
.search-box {
  --start-inset: var(--space-16);
  --shortcut-inset: var(--space-8);
  padding-inline: var(--start-inset);
  border-radius: var(--radius-pill);
}

.search-box.xs {
  --start-inset: var(--space-12);
  --shortcut-inset: var(--space-4);
}

.search-box.m {
  --shortcut-inset: var(--space-16);
}

.search-box:has(> .shortcut) {
  --round-end: calc(max(var(--control-visual), var(--type-body-large-line-height), var(--key-block)) / 2);
  --key-corner-reach: calc(var(--round-end) - var(--radius-tag));
  --key-corner-rise: calc(var(--key-block) / 2 - var(--radius-tag));
  --key-corner-slope: tan(atan2(var(--key-corner-rise), var(--key-corner-reach)));
  --key-corner-run: calc(var(--key-corner-reach) * sqrt(max(0, 1 - pow(var(--key-corner-slope), 2))));
  padding-inline-end: max(var(--shortcut-inset), var(--key-corner-reach) - var(--key-corner-run));
}

.search-box:has(> .clear) {
  padding-inline-end: calc((var(--control-visual) - var(--control-xs)) / 2);
}

.search-box.is-disabled > .clear {
  opacity: 1;
}

.shortcut {
  --key-fill: var(--container-bright);
}

.glass {
  flex: none;
}

.entry {
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1fr);
  min-inline-size: 0;
}

.entry > * {
  grid-area: 1 / 1;
}

.hint-room {
  visibility: hidden;
  overflow: hidden;
  white-space: nowrap;
}

input {
  inline-size: 0;
  min-inline-size: 100%;
}

input::-webkit-search-cancel-button {
  display: none;
}

.end {
  display: grid;
  flex: none;
}
</style>
