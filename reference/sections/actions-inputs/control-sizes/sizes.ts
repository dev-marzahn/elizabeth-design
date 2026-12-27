import type { ControlSize } from "../../../parts/sizes.ts";
import type { StateTable } from "../../../parts/states.ts";

export const controlSizes: StateTable<ControlSize> = { S: "s", XS: "xs", M: "m" };

export const rowsOfControls = ["All controls"] as const;
