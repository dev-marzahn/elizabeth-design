<script setup lang="ts">
import { computed } from "vue";
import { named, oneOf, pressableStates, sampleProps } from "../../../parts/states.ts";
import { qualities, qualityRow, storageRow, wifiRow } from "./rows.ts";
import SettingRow from "./SettingRow.vue";
import SettingRowSkeleton from "./SettingRowSkeleton.vue";
import SettingsSection from "./SettingsSection.vue";

const props = defineProps(sampleProps);

const rows = {
  Chevron: { ...storageRow, stacked: false },
  Dropdown: { ...qualityRow, stacked: false },
  Switch: { ...wifiRow, stacked: false },
  Stacked: { ...wifiRow, stacked: true },
} as const;
const expanded = { Collapsed: false, Expanded: true } as const;
const shownQuality = qualities[1];

const interaction = computed(() => oneOf(pressableStates, props.state));
const row = computed(() => named(rows, props.variant));
</script>

<template>
  <SettingsSection v-if="size === 'SettingsSection'" :open="named(expanded, variant)" :header-state="interaction" />
  <div v-else class="cf-panel frame">
    <SettingRowSkeleton v-if="size === 'SettingRowSkeleton'" v-bind="row" :choice="shownQuality" />
    <SettingRow v-else-if="row.kind === 'dropdown'" v-bind="row" :choice="shownQuality" :options="[shownQuality]" :state="interaction" />
    <SettingRow v-else-if="row.kind === 'switch'" v-bind="row" :on="true" :state="interaction" />
    <SettingRow v-else v-bind="row" :state="interaction" />
  </div>
</template>

<style scoped>
.frame {
  padding: var(--space-4);
}
</style>
