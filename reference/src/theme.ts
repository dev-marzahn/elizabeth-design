import { ref, watchEffect } from "vue";
import { jump } from "../parts/motion.ts";

export const accents = ["regent", "gloriana"] as const;
export const modes = ["light", "dark"] as const;

export type Accent = (typeof accents)[number];
export type Mode = (typeof modes)[number];

export const accentLabels: Readonly<Record<Accent, string>> = { regent: "Regent", gloriana: "Gloriana" };
export const modeLabels: Readonly<Record<Mode, string>> = { light: "Light", dark: "Dark" };
export type Density = "dense" | "touch";

export function useTheme(root: HTMLElement) {
  const accent = ref<Accent>("regent");
  const mode = ref<Mode>("light");
  watchEffect(() => {
    const theme = { app: accent.value, mode: mode.value };
    void jump(root, () => Object.assign(root.dataset, theme));
  }, { flush: "post" });
  return { accent, mode };
}

export function useDensity(root: HTMLElement, density: () => Density) {
  watchEffect(() => {
    root.dataset["density"] = density();
  });
}
