<script setup lang="ts">
import { computed } from "vue";
import { pick } from "../parts/look.ts";
import Kbd from "./Kbd.vue";
import { kbdVariants } from "./scope.ts";

defineOptions({ inheritAttrs: false });
const props = defineProps<{ variant: string }>();
const keys = computed(() => pick(kbdVariants, props.variant));
</script>

<template>
  <Kbd :keys="keys" />
</template>
