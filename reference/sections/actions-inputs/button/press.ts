import { onBeforeUnmount, ref, type Ref } from "vue";
import { motionReduced, springDuration } from "../../../parts/motion.ts";
import type { Look } from "../../../parts/states.ts";

export interface PressDemo {
  readonly look: Readonly<Ref<Look | undefined>>;
  replay(): void;
  takeOver(): void;
}

export function usePressDemo(target: Readonly<Ref<Element | null>>): PressDemo {
  const look = ref<Look>();
  let release: ReturnType<typeof setTimeout> | undefined;

  function takeOver(): void {
    clearTimeout(release);
    release = undefined;
    look.value = undefined;
  }

  function replay(): void {
    takeOver();
    const element = target.value;
    if (!element || motionReduced()) return;
    look.value = "is-pressed";
    release = setTimeout(takeOver, springDuration("spatial", "fast", element));
  }

  onBeforeUnmount(takeOver);
  return { look, replay, takeOver };
}
