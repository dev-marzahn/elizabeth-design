export const iconPaths = {
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  back: ["M19 12H5", "m11 6-6 6 6 6"],
  check: ["m5 12.5 4.5 4.5L19 7.5"],
  chevron: ["m9 5 7 7-7 7"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  copy: ["M9 9h10v11H9Z", "M5 15V4h10"],
  dash: ["M6 12h12"],
  current: ["M7.5 4.5h9q3 0 3 3v9q0 3-3 3h-9q-3 0-3-3v-9q0-3 3-3Z"],
  edit: ["M4 20h4L19 9l-4-4L4 16Z", "m13 7 4 4"],
  error: ["M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z", "M12 7v6", "M12 16.5v.5"],
  expand: ["m6 9 6 6 6-6"],
  filter: ["M4 6h16", "M7 12h10", "M10 18h4"],
  folder: ["M3.5 6.5h6l2 2h9v10.5h-17Z"],
  home: ["M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4Z"],
  inbox: ["M4 13l2.5-8h11L20 13v6H4Z", "M4 13h5l1 2h4l1-2h5"],
  info: ["M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z", "M12 11v6", "M12 7.5v.5"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  more: ["M6 12h.01", "M12 12h.01", "M18 12h.01"],
  note: ["M4 5h16v11H9l-5 4Z", "M8 9h8", "M8 12h5"],
  person: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4.5 20a7.5 7.5 0 0 1 15 0Z"],
  pin: ["M9 4h6l-1 6 3 3H7l3-3-1-6Z", "M12 13v7"],
  plus: ["M12 5v14", "M5 12h14"],
  retry: ["M19 12a7 7 0 1 1-2.05-4.95", "M19 4v4h-4"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z", "m15.1 15.1 4.9 4.9"],
  star: ["m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"],
  success: ["M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z", "m8 12.5 3 3 5-6"],
  trash: ["M5 7h14", "M10 7V4.5h4V7", "m7 7 1 13h8l1-13"],
  warning: ["M12 3.5 21.5 20h-19Z", "M12 10v4.5", "M12 17.5v.5"],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof iconPaths;
export type IconSize = "default" | "small" | "inline";

export const solidIcons: ReadonlySet<IconName> = new Set(["current"]);

const filledPaths: Partial<Record<IconName, readonly string[]>> = {
  folder: iconPaths.folder,
  home: iconPaths.home,
  person: iconPaths.person,
  pin: [iconPaths.pin[0], "M11 13h2v6a1 1 0 0 1-2 0Z"],
  star: iconPaths.star,
};

export function fillable(name: IconName): boolean {
  return filledPaths[name] !== undefined;
}

export function iconShape(name: IconName, filled: boolean): readonly string[] {
  return (filled && filledPaths[name]) || iconPaths[name];
}

export const directionalIcons: ReadonlySet<IconName> = new Set(["arrow", "back", "chevron"]);
