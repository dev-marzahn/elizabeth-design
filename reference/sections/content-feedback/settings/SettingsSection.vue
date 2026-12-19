<script setup lang="ts">
import { type PropType, ref } from "vue";
import ExpandHeader from "../parts/ExpandHeader.vue";
import Reveal from "../../../parts/Reveal.vue";
import type { PressableState } from "../../../parts/states.ts";
import { qualities, qualityRow, storageRow, wifiRow } from "./rows.ts";
import SettingRow from "./SettingRow.vue";
import SettingRowSkeleton from "./SettingRowSkeleton.vue";
import SettingsItem from "./SettingsItem.vue";

defineProps({
  open: { type: Boolean, required: true },
  instant: { type: Boolean, default: false },
  placeholder: { type: Boolean, default: false },
  headerState: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ toggle: [] }>();

const wifiOnly = ref(true);
const quality = ref<string>(qualities[1]);
</script>

<template>
  <section class="settings">
    <ExpandHeader over="rows" :open="open" :state="headerState" @toggle="emit('toggle')">
      <span class="type-title-large">Downloads</span>
    </ExpandHeader>
    <Reveal :open="open" :instant="instant">
      <ul class="rows cf-panel" :aria-busy="placeholder">
        <SettingsItem :placeholder="placeholder">
          <SettingRow v-bind="storageRow" />
          <template #skeleton><SettingRowSkeleton v-bind="storageRow" /></template>
        </SettingsItem>
        <SettingsItem :placeholder="placeholder">
          <SettingRow v-bind="qualityRow" v-model:choice="quality" :options="qualities" />
          <template #skeleton><SettingRowSkeleton v-bind="qualityRow" :choice="quality" /></template>
        </SettingsItem>
        <SettingsItem :placeholder="placeholder">
          <SettingRow v-bind="wifiRow" v-model:on="wifiOnly" />
          <template #skeleton><SettingRowSkeleton v-bind="wifiRow" /></template>
        </SettingsItem>
      </ul>
    </Reveal>
  </section>
</template>

<style scoped>
.settings {
  display: grid;
  gap: var(--space-8);
}

.rows {
  margin: 0;
  padding: var(--space-4);
  list-style: none;
}

.rows > * + * {
  border-block-start: var(--hairline) solid var(--border-subtle);
}
</style>
