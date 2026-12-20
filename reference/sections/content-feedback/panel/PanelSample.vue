<script setup lang="ts">
import { computed } from "vue";
import Icon from "../../../parts/Icon.vue";
import { named, oneOf, pressableStates, sampleProps } from "../../../parts/states.ts";
import ExpandablePanel from "./ExpandablePanel.vue";
import LiftPanel from "./LiftPanel.vue";

const props = defineProps(sampleProps);

const expanded = { Collapsed: false, Expanded: true } as const;
const staticParts = ["Panel", "SectionTitle", "SectionTitle with icon", "Eyebrow"] as const;

const interaction = computed(() => oneOf(pressableStates, props.state));
const staticPart = computed(() => oneOf(staticParts, props.variant));
</script>

<template>
  <LiftPanel v-if="size === 'Interactive panel'" :state="interaction" />
  <ExpandablePanel v-else-if="size === 'Expandable panel'" :open="named(expanded, variant)" :header-state="interaction" />
  <div v-else-if="staticPart === 'Panel'" class="cf-panel cf-inset">
    <p class="still type-body-medium">Two drives, 3.1 TB free</p>
  </div>
  <h3 v-else-if="staticPart === 'SectionTitle'" class="title type-title-large">Storage</h3>
  <h3 v-else-if="staticPart === 'SectionTitle with icon'" class="title type-title-large">
    <Icon name="folder" size="default" />
    Storage
  </h3>
  <div v-else class="eyebrowed">
    <p class="cf-eyebrow type-label-medium">Library</p>
    <h3 class="still type-headline-small">Films</h3>
  </div>
</template>

<style scoped>
.still {
  margin: 0;
  text-align: start;
}

.title {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  margin: 0;
}

.eyebrowed {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
}
</style>
