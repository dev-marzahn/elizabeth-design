import { onBeforeUnmount, readonly, ref } from "vue";
import { plainDuration } from "../../../parts/motion.ts";

export function useDelayedPlaceholder() {
  const loading = ref(false);
  const placeholder = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function stop(): void {
    clearTimeout(timer);
    loading.value = false;
    placeholder.value = false;
  }

  function start(): void {
    stop();
    loading.value = true;
    timer = setTimeout(() => (placeholder.value = true), plainDuration("skeleton-delay"));
  }

  onBeforeUnmount(stop);

  return { loading: readonly(loading), placeholder: readonly(placeholder), start, stop };
}
