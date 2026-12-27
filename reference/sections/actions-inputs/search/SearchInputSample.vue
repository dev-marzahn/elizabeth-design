<script setup lang="ts">
import { computed } from "vue";
import { named, typingStates } from "../../../parts/states.ts";
import { searchShortcut } from "../parts/searchShortcut.ts";
import { searchVariants } from "./scope.ts";
import SearchInput from "../../../parts/SearchInput.vue";

const props = defineProps<{ variant: string; state: string }>();
const search = computed(() => named(searchVariants, props.variant));
const shown = computed(() => named(typingStates, props.state));
</script>

<template>
  <div class="frame">
    <SearchInput
      class="whole-hint"
      :model-value="search.query"
      :scope="search.scope"
      :shortcut="searchShortcut"
      :look="shown.look"
      :disabled="shown.disabled"
    />
  </div>
</template>

<style scoped>
.frame {
  display: grid;
}

.whole-hint {
  min-inline-size: calc(var(--space-32) * 8);
}
</style>
