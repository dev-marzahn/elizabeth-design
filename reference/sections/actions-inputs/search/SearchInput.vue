<script setup lang="ts">
import { computed, ref, type PropType } from "vue";
import IconButton from "../button/IconButton.vue";
import Icon from "../parts/Icon.vue";
import { lookClass, type Look } from "../parts/look.ts";
import Kbd from "./Kbd.vue";
import { scopeHint, type Scope } from "./scope.ts";

const props = defineProps({
  scope: { type: Object as PropType<Scope>, required: true },
  shortcut: { type: Array as PropType<readonly string[] | undefined>, default: undefined },
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const query = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | null>(null);
const hint = computed(() => scopeHint(props.scope));

function clear(): void {
  query.value = "";
  field.value?.focus();
}

function escape(): void {
  if (query.value === "") field.value?.blur();
  else query.value = "";
}
</script>

<template>
  <div class="ai-control ai-field-box ai-search" :class="[lookClass(look), { 'is-disabled': disabled }]">
    <Icon name="search" size="small" class="glass" />
    <input
      ref="field"
      v-model="query"
      class="ai-bare-input type-body-large"
      type="search"
      :aria-label="hint"
      :placeholder="hint"
      :disabled="disabled"
      @keydown.esc.prevent="escape"
    />
    <Transition name="ai-fade" mode="out-in">
      <span v-if="query" key="clear" class="end">
        <IconButton icon="close" label="Clear search" size="small" :disabled="disabled" @click="clear" />
      </span>
      <span v-else-if="shortcut" key="shortcut" class="end"><Kbd :keys="shortcut" /></span>
    </Transition>
  </div>
</template>

<style scoped>
.ai-search {
  padding-inline-end: var(--space-4);
}

.glass {
  flex: none;
  color: var(--text-muted);
}

input::-webkit-search-cancel-button {
  appearance: none;
}

.end {
  display: grid;
  flex: none;
}
</style>
