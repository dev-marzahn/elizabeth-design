<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import { useDelayedPlaceholder } from "../parts/delayedPlaceholder.ts";
import SettingsSection from "./SettingsSection.vue";
import { useShowAgain } from "../../../parts/motion.ts";

const { shown, instant, showAgain } = useShowAgain();
const { loading, placeholder, start, stop } = useDelayedPlaceholder();

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="settings-live">
    <SettingsSection :open="shown" :instant="instant" :placeholder="placeholder" @toggle="shown = !shown" />
    <Button tone="ghost" v-if="loading" icon="check" @press="stop">Finish loading</Button>
    <Button tone="ghost" v-else icon="retry" @press="start">Reload</Button>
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
