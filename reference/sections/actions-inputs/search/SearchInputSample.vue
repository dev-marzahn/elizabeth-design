<script setup lang="ts">
import { computed } from "vue";
import { pick, typingStates } from "../parts/look.ts";
import { searchShortcut, searchVariants } from "./scope.ts";
import SearchInput from "./SearchInput.vue";

const props = defineProps<{ variant: string; state: string }>();
const search = computed(() => pick(searchVariants, props.variant));
const shown = computed(() => pick(typingStates, props.state));
</script>

<template>
  <SearchInput
    :model-value="search.query"
    :scope="search.scope"
    :shortcut="searchShortcut"
    :look="shown.look"
    :disabled="shown.disabled"
  />
</template>
