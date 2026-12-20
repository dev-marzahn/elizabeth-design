import { computed, onBeforeUnmount, readonly, ref, type Ref } from "vue";
import type { Density } from "./theme.ts";

export type Layout = "wide" | "narrow";

const expanded = "(min-width: 840px)";
const expandedWithFinePointer = `${expanded} and (pointer: fine)`;

function useMediaQuery(query: string): Readonly<Ref<boolean>> {
  const list = window.matchMedia(query);
  const matches = ref(list.matches);
  const follow = (event: MediaQueryListEvent) => {
    matches.value = event.matches;
  };
  list.addEventListener("change", follow);
  onBeforeUnmount(() => list.removeEventListener("change", follow));
  return readonly(matches);
}

export function useViewport() {
  const wide = useMediaQuery(expanded);
  const dense = useMediaQuery(expandedWithFinePointer);
  return {
    layout: computed<Layout>(() => (wide.value ? "wide" : "narrow")),
    density: computed<Density>(() => (dense.value ? "dense" : "touch")),
  };
}
