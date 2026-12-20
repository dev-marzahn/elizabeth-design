import { afterEach, expect, test, vi } from "vite-plus/test";
import { useLiveHighlight } from "./highlight.ts";

function preferReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduce && query.includes("reduce"), media: query }));
}

afterEach(() => vi.unstubAllGlobals());

test("a live change lights its row, fades once the fill settles, then clears", () => {
  preferReducedMotion(false);
  const { flash, settled, highlightOf } = useLiveHighlight<number>();

  flash(1);
  expect([highlightOf(1), highlightOf(2)]).toEqual(["on", null]);
  settled(2);
  expect(highlightOf(1)).toBe("on");
  settled(1);
  expect(highlightOf(1)).toBe("fading");
  settled(1);
  expect(highlightOf(1)).toBeNull();
});

test("a live change under reduced motion never lights its row", () => {
  preferReducedMotion(true);
  const { flash, highlightOf } = useLiveHighlight<number>();

  flash(1);
  expect(highlightOf(1)).toBeNull();
});
