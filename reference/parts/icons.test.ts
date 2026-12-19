import { expect, test } from "vite-plus/test";
import { fillable, iconPaths, iconShape, type IconName } from "./icons.ts";

const fillableNames = (Object.keys(iconPaths) as IconName[]).filter(fillable);

test.each(fillableNames)("the filled %s icon draws only closed areas, so no part vanishes without a stroke", (name) => {
  for (const path of iconShape(name, true)) expect(path).toMatch(/Z$/);
});
