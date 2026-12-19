<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type PropType } from "vue";
import IconButton from "./IconButton.vue";
import Icon from "./Icon.vue";
import { ariaShortcut, isTextEntry, pressesShortcut, typesText } from "./keys.ts";
import type { Look } from "./states.ts";
import Kbd from "./Kbd.vue";
import { scopeHint, type Scope } from "./search.ts";

const props = defineProps({
  scope: { type: Object as PropType<Scope>, required: true },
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
  <div class="rp-control rp-field-box search-box type-body-large" :class="[look, { 'is-disabled': disabled }]">
    <Icon name="search" size="small" class="glass" />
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
      <span v-if="query" key="clear" class="end">
        <IconButton icon="close" label="Clear search" size="xs" :disabled="disabled" @click="clear" />
      </span>
      <span v-else-if="shownShortcut" key="shortcut" class="end"><Kbd :keys="shownShortcut" /></span>
    </Transition>
  </div>
</template>

<style scoped>
.search-box {
  min-block-size: var(--target-touch);
  padding-inline: var(--space-16) var(--space-8);
  border-radius: var(--radius-pill);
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
