import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite-plus";
import { loadThemes } from "../scripts/tokens.ts";
import { themeSheet } from "./build/theme-sheet.ts";

const repositoryRoot = fileURLToPath(new URL("..", import.meta.url));
const themeModule = "virtual:elizabeth-themes.css";
const resolvedThemeModule = `\0${themeModule}`;

function elizabethThemes(): Plugin {
  return {
    name: "elizabeth-themes",
    configureServer(server) {
      server.watcher.add(`${repositoryRoot}tokens`);
    },
    resolveId: (id) => (id === themeModule ? resolvedThemeModule : undefined),
    async load(id) {
      if (id !== resolvedThemeModule) return;
      const themes = await loadThemes(repositoryRoot);
      if (!themes.ok) throw new Error(`The tokens are invalid:\n${themes.problems.join("\n")}`);
      return themeSheet(themes.value, "/fonts");
    },
    hotUpdate({ file }) {
      if (!file.startsWith(`${repositoryRoot}tokens/`)) return;
      const module = this.environment.moduleGraph.getModuleById(resolvedThemeModule);
      return module ? [module] : [];
    },
  };
}

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  publicDir: false,
  plugins: [vue(), elizabethThemes()],
  server: { fs: { allow: [repositoryRoot] } },
  resolve: { alias: { "/fonts": `${repositoryRoot}fonts` } },
  test: { environment: "happy-dom", setupFiles: ["src/testFonts.ts"], include: ["**/*.test.ts"] },
});
