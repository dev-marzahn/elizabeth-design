import { nextTick, ref } from "vue";

export function useShowAgain() {
  const shown = ref(true);
  const instant = ref(false);

  async function showAgain(): Promise<void> {
    instant.value = true;
    shown.value = false;
    await nextTick();
    void document.documentElement.offsetWidth;
    instant.value = false;
    shown.value = true;
  }

  return { shown, instant, showAgain };
}
