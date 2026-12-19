<script setup lang="ts">
import { computed } from "vue";
import { named } from "../../../parts/states.ts";
import Kbd from "../../../parts/Kbd.vue";
import { kbdVariants } from "./scope.ts";

defineOptions({ inheritAttrs: false });
const props = defineProps<{ variant: string }>();
const keys = computed(() => named(kbdVariants, props.variant));
</script>

<template>
  <Kbd :keys="keys" />
</template>
