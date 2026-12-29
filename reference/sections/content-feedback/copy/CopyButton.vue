<script setup lang="ts">
import { computed, onBeforeUnmount, type PropType, ref } from "vue";
import { sizeRules, type ButtonSize } from "../../../parts/buttons.ts";
import Icon from "../../../parts/Icon.vue";
import IconButton from "../../../parts/IconButton.vue";
import { effectDuration, plainDuration } from "../../../parts/motion.ts";
import { controlState, type PressableState } from "../../../parts/states.ts";
import { useClipboard } from "./clipboard.ts";

const props = defineProps({
  text: { type: String, required: true },
  size: { type: String as PropType<ButtonSize>, default: "s" },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  copied: { type: Boolean, default: false },
});
const emit = defineEmits<{ copied: []; failed: [] }>();

const writeText = useClipboard();
const shown = computed(() => controlState(props.state));
const iconSize = computed(() => sizeRules[props.size].iconOnly);
const confirming = ref(false);
const showsCheck = computed(() => confirming.value || props.copied);
let timer: ReturnType<typeof setTimeout> | undefined;

function showCopied(): void {
  clearTimeout(timer);
  confirming.value = true;
  timer = setTimeout(() => (confirming.value = false), effectDuration("fast") + plainDuration("copy-feedback"));
}

async function copy(): Promise<void> {
  try {
    await writeText(props.text);
    showCopied();
    emit("copied");
  } catch {
    emit("failed");
  }
}

onBeforeUnmount(() => clearTimeout(timer));

defineExpose({ showCopied });
</script>

<template>
  <span class="copy-control">
    <IconButton label="Copy" :size="size" :look="shown.look" :disabled="shown.disabled" @click="copy">
      <span class="crossfade">
        <Icon :size="iconSize" name="copy" class="icon" :class="{ hidden: showsCheck }" />
        <Icon :size="iconSize" name="check" class="icon check" :class="{ hidden: !showsCheck }" />
      </span>
    </IconButton>
    <span class="rp-visually-hidden" aria-live="polite">{{ showsCheck ? "Copied" : "" }}</span>
  </span>
</template>

<style scoped>
.copy-control {
  position: relative;
  display: inline-flex;
}

.crossfade {
  display: grid;
}

.icon {
  grid-area: 1 / 1;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.check {
  color: var(--success-text);
}

.hidden {
  opacity: 0;
}
</style>
