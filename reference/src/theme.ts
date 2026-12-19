import { ref, watchEffect } from "vue";

export const accents = [
  { value: "regent", label: "Regent" },
  { value: "gloriana", label: "Gloriana" },
] as const;

export const modes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export type Accent = (typeof accents)[number]["value"];
export type Mode = (typeof modes)[number]["value"];
export type Density = "dense" | "touch";

export function useTheme(root: HTMLElement) {
  const accent = ref<Accent>("regent");
  const mode = ref<Mode>("light");
  watchEffect(() => {
    root.classList.add("changing-theme");
    root.dataset["app"] = accent.value;
    root.dataset["mode"] = mode.value;
    void root.offsetWidth;
    root.classList.remove("changing-theme");
  }, { flush: "post" });
  return { accent, mode };
}

export function useDensity(root: HTMLElement, density: () => Density) {
  watchEffect(() => {
    root.dataset["density"] = density();
  });
}
