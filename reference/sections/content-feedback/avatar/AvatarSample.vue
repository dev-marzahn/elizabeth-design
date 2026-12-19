<script setup lang="ts">
import { computed } from "vue";
import { named, oneOf, pressableStates, sampleProps } from "../../../parts/states.ts";
import AvatarPicture from "./AvatarPicture.vue";
import ProviderLogoFrame from "./ProviderLogoFrame.vue";

const props = defineProps(sampleProps);

const shapes = { "Row · 48": "row-touch", "Row · 36": "row-dense", "Detail · 56": "tile" } as const;
const pictures = {
  Image: { content: "image", label: "" },
  Labelled: { content: "image", label: "4K" },
  Initial: { content: "initial", label: "" },
  Icon: { content: "icon", label: "" },
} as const;
const logos = { Frame: false, Fallback: true } as const;

const selected = computed(() => props.state === "Selected");
const interaction = computed(() => (selected.value ? "Rest" : oneOf(pressableStates, props.state)));
</script>

<template>
  <ProviderLogoFrame v-if="size === 'ProviderLogo'" :fallback="named(logos, variant)" />
  <AvatarPicture v-else :shape="named(shapes, size)" v-bind="named(pictures, variant)" :state="interaction" :selected="selected" />
</template>
