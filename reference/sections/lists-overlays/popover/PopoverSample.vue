<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import Button from "../../../parts/Button.vue";
import IconButton from "../../../parts/IconButton.vue";
import { named, interactionFlags, stateNamed } from "../../../parts/states.ts";
import MenuItem from "./MenuItem.vue";
import { type MenuEntry, popoverTables, sourceMenu } from "./menu.ts";
import WithTooltip from "./WithTooltip.vue";

type TooltipSide = "below" | "end";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const frozen = computed(() => stateNamed(props.state));
const [rename, pin, remove] = sourceMenu;
const menuItems: Readonly<Record<string, { entry: MenuEntry; checked: boolean | null }>> = {
  Plain: { entry: rename, checked: null },
  Checked: { entry: pin, checked: true },
  Danger: { entry: remove, checked: null },
};
const tooltipSides: Readonly<Record<string, TooltipSide>> = { Below: "below", End: "end" };
const menuItem = computed(() => (props.size === popoverTables.menuItem.title ? named(menuItems, props.variant) : null));
const tooltipSide = computed(() => (props.size === popoverTables.tooltip.title ? named(tooltipSides, props.variant) : null));
</script>

<template>
  <div v-if="menuItem" class="rp-menu lo-fit" data-density="dense">
    <MenuItem
      :icon="menuItem.entry.icon"
      :label="menuItem.entry.label"
      :checked="menuItem.checked"
      :danger="menuItem.entry.danger === true"
      :flags="interactionFlags(frozen)"
    />
  </div>
  <div v-else-if="tooltipSide" class="tooltip-sample" :class="`${tooltipSide}-room`" data-density="dense">
    <WithTooltip text="Pin to top" :side="tooltipSide" shown>
      <IconButton icon="pin" label="Pin to top" />
    </WithTooltip>
  </div>
  <div v-else class="anchor-sample" data-density="dense">
    <Button tone="outlined">Actions</Button>
    <div class="rp-menu" role="menu" aria-label="Actions">
      <MenuItem v-for="entry in sourceMenu" :key="entry.key" :icon="entry.icon" :label="entry.label" :danger="'danger' in entry" :checked="entry.key === 'pin' ? true : null" />
    </div>
  </div>
</template>

<style scoped>
.rp-menu {
  text-wrap: var(--line-wrap);
}

.anchor-sample {
  display: grid;
  justify-items: start;
  gap: var(--space-4);
  text-align: start;
}

.tooltip-sample {
  display: grid;
  justify-items: start;
}

.below-room {
  padding-block-end: var(--space-32);
  padding-inline: var(--space-32);
}

.end-room {
  padding-inline-end: var(--lo-stage-popover-end-room);
}
</style>
