<script setup lang="ts">
import ActionButton from "../parts/ActionButton.vue";
import { useDelayedPlaceholder } from "../parts/delayedPlaceholder.ts";
import SettingsSection from "./SettingsSection.vue";
import { useShowAgain } from "../parts/showAgain.ts";

const { shown, instant, showAgain } = useShowAgain();
const { loading, placeholder, start, stop } = useDelayedPlaceholder();

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="settings-live">
    <SettingsSection :open="shown" :instant="instant" :placeholder="placeholder" @toggle="shown = !shown" />
    <ActionButton v-if="loading" label="Finish loading" icon="check" @press="stop" />
    <ActionButton v-else label="Reload" icon="retry" @press="start" />
  </div>
</template>

<style scoped>
.settings-live {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}

.settings-live > :first-child {
  justify-self: stretch;
}
</style>
