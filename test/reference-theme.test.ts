import { expect } from "bun:test";
import { test } from "node:test";
import { themeSheet } from "../reference/build/theme-sheet.ts";
import { loadThemes } from "../scripts/tokens.ts";
import { resolve } from "node:path";
import { createServer } from "vite-plus";
import config from "../reference/vite.config.ts";

test("density aliases cannot mask a token or another density pair", async () => {
  const themes = await loadThemes(process.cwd());
  if (!themes.ok) throw new Error(themes.problems.join("\n"));
  const [theme] = themes.value;
  const target = theme?.tokens.get("target.dense");
  if (!theme || !target) throw new Error("Missing target.dense");
  const renderWith = (...paths: string[]) => {
    const tokens = new Map(theme.tokens);
    for (const path of paths) tokens.set(path, target);
    return themeSheet([{ ...theme, tokens }], "/fonts");
  };
  expect(() => renderWith("target")).toThrow("would both be named target");
  expect(() => renderWith("dense.target", "touch.target")).toThrow("Duplicate density alias: target");
});

test("the development server watches tokens and refreshes the theme on add, removal and edit", async (t) => {
  const server = await createServer({
    ...config,
    configFile: false,
    server: { middlewareMode: true, ws: false },
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true },
  });
  try {
    await t.waitFor(() => expect(server.watcher.getWatched()[resolve("tokens")] ?? []).toContain("shared.json"));
    const sheet = "virtual:elizabeth-themes.css";
    for (const event of ["add", "unlink", "change"] as const) {
      await server.transformRequest(sheet);
      const module = await server.moduleGraph.getModuleByUrl(sheet);
      expect(module?.transformResult).toBeTruthy();
      server.watcher.emit(event, resolve("tokens/shared.json"));
      await t.waitFor(() => expect(module?.transformResult === null).toBe(true));
    }
  } finally {
    await server.close();
  }
});
