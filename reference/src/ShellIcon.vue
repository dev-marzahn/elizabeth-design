<script setup lang="ts">
defineProps<{ name: "current" | "expand" | "replay" }>();
</script>

<template>
  <svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path v-if="name === 'current'" d="M5 3h6q2 0 2 2v6q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Z" class="filled" />
    <path v-else-if="name === 'expand'" d="M4 6l4 4 4-4" class="stroked" />
    <g v-else class="stroked">
      <path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2" />
      <path d="M3.5 2.5v2.8h2.8" />
    </g>
  </svg>
</template>

<style scoped>
.icon {
  flex: none;
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
}

.filled {
  fill: currentColor;
}

.stroked {
  fill: none;
  stroke: currentColor;
  stroke-width: var(--hairline);
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
