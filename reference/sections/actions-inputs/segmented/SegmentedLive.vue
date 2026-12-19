<script setup lang="ts">
import { computed, ref, useId } from "vue";
import OptionMenu from "../../../parts/OptionMenu.vue";
import FilterChip from "./FilterChip.vue";
import Segmented from "../../../parts/Segmented.vue";
import { following, periods } from "./segments.ts";

const anyone = "Anyone";
const owners = [anyone, "Ada", "Grace"] as const;
const period = ref("Week");
const starred = ref(false);
const owner = ref<string>(anyone);
const picking = ref(false);
const menuId = useId();
const anchor = ref<HTMLElement | null>(null);
const ownerLabel = computed(() => (owner.value === anyone ? "Owner" : `Owner: ${owner.value}`));

function replay(): void {
  period.value = following(periods, period.value);
}

function leave(event: FocusEvent): void {
  if (!(event.relatedTarget instanceof Node && anchor.value?.contains(event.relatedTarget))) picking.value = false;
}

defineExpose({ replay });
</script>

<template>
  <div class="ai-live-segments">
    <Segmented v-model="period" caption="Period" :options="periods" />
    <div class="chips">
      <FilterChip icon="star" label="Starred" :on="starred" @click="starred = !starred" />
      <div ref="anchor" class="anchor" @focusout="leave">
        <FilterChip
          icon="pin"
          :label="ownerLabel"
          :on="owner !== anyone"
          picker
          :expanded="picking"
          :aria-controls="menuId"
          @click="picking = !picking"
        />
        <OptionMenu
          :id="menuId"
          v-model:chosen="owner"
          v-model:open="picking"
          class="menu"
          aria-label="Owner"
          :options="owners"
          :anchor="anchor"
          @settle="anchor?.querySelector('button')?.focus()"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-live-segments {
  display: grid;
  gap: var(--space-16);
  min-inline-size: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.anchor {
  position: relative;
}

.menu {
  inset-inline-start: 0;
  min-inline-size: calc(var(--space-32) * 5);
}
</style>
