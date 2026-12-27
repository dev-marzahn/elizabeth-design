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
  padding-inline-end: var(--shortcut-inset);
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

input::-webkit-search-cancel-button {
  appearance: none;
}

.end {
  display: grid;
  flex: none;
}
</style>
