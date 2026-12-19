import { expect, test } from "bun:test";
import { themeOf, tokenOf } from "../generator/themes.ts";
import { loadThemes, type Theme } from "../scripts/tokens.ts";
import { toHex } from "../scripts/values.ts";

test("only accent roles and the warm shadow are app-specific sources", async () => {
  const roles = ["accent", "accent-hover", "accent-fg", "accent-soft", "accent-ring", "accent-text", "accent-chip",
    "accent-container", "on-accent-container", "inverse-accent", "primary-fixed", "primary-fixed-dim", "on-primary-fixed", "on-primary-fixed-variant", "shadow"];
  for (const app of ["regent", "gloriana"]) {
    for (const mode of ["light", "dark"]) {
      const { accent } = await Bun.file(`${import.meta.dir}/../tokens/${app}/${mode}.json`).json();
      expect(Object.keys(accent).sort()).toEqual(roles.toSorted());
      expect(Object.keys(accent.shadow)).toEqual(["warm"]);
    }
  }
});

function pixels(theme: Theme, path: string): number {
  const token = tokenOf(theme, path);
  if (token.type !== "dimension" || token.value.unit !== "px") throw new Error(`${path} is not a pixel dimension`);
  return token.value.value;
}

const fixed = {
  "secondary-fixed": "surface-3",
  "secondary-fixed-dim": "border-strong",
  "on-secondary-fixed": "text",
  "on-secondary-fixed-variant": "text-muted",
};

test("fixed roles, segment corners and translucent layers follow their source tokens", async () => {
  const themes = await loadThemes(`${import.meta.dir}/..`);
  if (!themes.ok) throw new Error(themes.problems.join());
  for (const theme of themes.value) {
    const light = themeOf(themes.value, theme.brand, "light");
    const get = (path: string) => tokenOf(theme, path);
    for (const [role, source] of Object.entries(fixed)) {
      expect(get(role)).toEqual(tokenOf(light, source));
      expect(get(role.replace("secondary", "tertiary"))).toEqual(get(role));
    }
    for (const path of theme.tokens.keys()) {
      if (path.includes("primary-fixed")) expect(get(path)).toEqual(tokenOf(light, path));
    }
    const px = (path: string) => pixels(theme, path);
    expect(px("segment.radius")).toBe(px("radius.medium") - px("segment.inset"));
    expect(px("segment.radius")).toBe(px("radius.small"));
    const color = (path: string) => {
      const token = get(path);
      if (token.type !== "color") throw new Error(path);
      return toHex(token.value);
    };
    expect(color("accent-ring")).toBe(color("accent"));
    expect(color("accent-chip")).toBe(color("accent-fg"));
    const opposite = themeOf(themes.value, theme.brand, theme.mode === "light" ? "dark" : "light");
    expect(get("inverse-accent")).toEqual(tokenOf(opposite, "accent"));
    const tonal = theme.mode === "light"
      ? { container: "primary-fixed", content: "on-primary-fixed" }
      : { container: "on-primary-fixed-variant", content: "primary-fixed" };
    expect(get("accent-container")).toEqual(get(tonal.container));
    expect(get("on-accent-container")).toEqual(get(tonal.content));
    for (const [path, token] of theme.tokens) {
      if (token.type !== "shadow") continue;
      for (const layer of token.value) {
        if (!layer.inset) expect(toHex(layer.color)).toBe(color(path === "shadow.warm" ? "accent" : "shadow-ink"));
      }
    }
  }
});

test("switch thumbs grow through off, on and pressed, and radio marks sit inside their tracks, and the slider handle stands taller than its track and narrows when pressed", async () => {
  const themes = await loadThemes(`${import.meta.dir}/..`);
  if (!themes.ok) throw new Error(themes.problems.join());
  for (const theme of themes.value) {
    const px = (path: string) => pixels(theme, path);
    expect(px("switch.thumb-off")).toBeLessThan(px("switch.thumb-on"));
    expect(px("switch.thumb-on")).toBeLessThan(px("switch.thumb-pressed"));
    expect(px("switch.thumb-pressed")).toBeLessThan(px("switch.height"));
    expect(px("switch.height")).toBeLessThan(px("switch.width"));
    expect(px("choice.dot")).toBeLessThan(px("choice.radio"));
    for (const density of ["dense", "touch"]) {
      expect(px(`slider.groove.${density}`)).toBeLessThan(px(`slider.handle.${density}`));
      expect(px("slider.stop")).toBeLessThan(px(`slider.groove.${density}`));
    }
    expect(px("slider.handle-pressed-width")).toBeLessThan(px("slider.handle-width"));
  }
});
