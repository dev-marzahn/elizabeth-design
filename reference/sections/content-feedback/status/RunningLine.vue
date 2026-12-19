<script setup lang="ts">
import StatusDot from "../../../parts/StatusDot.vue";
</script>

<template>
  <p class="running rp-tone-pending type-body-medium">
    <StatusDot />
    <span><span class="verb">Syncing</span> 12 of 40 films</span>
  </p>
</template>

<style scoped>
.running {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  margin: 0;
  color: var(--text-muted);
}

.verb {
  color: var(--tone-text);
}
</style>
