<script setup lang="ts">
import { computed } from "vue";
import { named, typingStates } from "../../../parts/states.ts";
import { searchShortcut, searchVariants } from "./scope.ts";
import SearchInput from "../../../parts/SearchInput.vue";

const props = defineProps<{ variant: string; state: string }>();
const search = computed(() => named(searchVariants, props.variant));
const shown = computed(() => named(typingStates, props.state));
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
