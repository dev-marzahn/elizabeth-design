<script setup lang="ts">
export type IconName = "home" | "folder" | "person" | "plus" | "check" | "search" | "more" | "close" | "back" | "trash" | "pin" | "chevron" | "edit" | "menu";

withDefaults(defineProps<{ name: IconName; filled?: boolean; small?: boolean }>(), { filled: false, small: false });

const outlines: Record<IconName, string> = {
  home: "M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4Z",
  folder: "M3.5 6.5h6l2 2h9v10.5h-17Z",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8a7.5 7.5 0 0 1 15 0Z",
  plus: "M12 5v14M5 12h14",
  check: "m5 12.5 4.5 4.5L19 7.5",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20",
  more: "M6 12h.01M12 12h.01M18 12h.01",
  close: "M6 6l12 12M18 6 6 18",
  back: "M19 12H5m6-6-6 6 6 6",
  trash: "M5 7h14M10 7V4.5h4V7m-7 0 1 13h8l1-13",
  pin: "M9 4h6l-1 6 3 3H7l3-3-1-6Zm3 9v7",
  chevron: "m6 9 6 6 6-6",
  edit: "M4 20h4L19 9l-4-4L4 16Zm9-13 4 4",
  menu: "M4 7h16M4 12h16M4 17h16",
};
const fillable = new Set<IconName>(["home", "folder", "person", "pin"]);
</script>

<template>
  <svg class="lo-icon" :class="{ small, filled: filled && fillable.has(name), directional: name === 'back' }" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path :d="outlines[name]" />
  </svg>
</template>

<style scoped>
.lo-icon {
  flex: none;
  inline-size: var(--icon-default);
  block-size: var(--icon-default);
  fill: none;
  stroke: currentColor;
  stroke-width: var(--focus-width);
  stroke-linecap: round;
  stroke-linejoin: round;
}

.directional:dir(rtl) {
  scale: -1 1;
}

.small {
  inline-size: var(--icon-small);
  block-size: var(--icon-small);
}

.filled {
  fill: currentColor;
}
</style>
