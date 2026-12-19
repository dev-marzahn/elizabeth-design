<script setup lang="ts">
withDefaults(defineProps<{ scene?: "dusk" | "noon" }>(), { scene: "dusk" });
</script>

<template>
  <svg class="scene" :class="scene" viewBox="0 0 48 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <path class="sky" d="M0 0h48v48H0Z" />
    <path class="sun" d="M30 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z" />
    <path class="far" d="M0 34l12-12 10 9 8-6 18 13v10H0Z" />
    <path class="near" d="M0 40l16-9 14 7 18-5v15H0Z" />
  </svg>
</template>

<style scoped>
.scene {
  display: block;
  inline-size: 100%;
  block-size: 100%;
}

.sky {
  fill: var(--accent-soft);
}

.sun {
  fill: var(--warning);
}

.far {
  fill: var(--accent-ring);
}

.near {
  fill: var(--accent);
}

.noon .sky {
  fill: var(--info);
}

.noon .sun {
  fill: var(--surface);
}

.noon .far {
  fill: var(--success);
}

.noon .near {
  fill: var(--success-text);
}
</style>
