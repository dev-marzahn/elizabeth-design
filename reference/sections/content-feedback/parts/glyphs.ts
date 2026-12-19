export const glyphStrokes = {
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  copy: ["M9 9h10v11H9Z", "M5 15V4h10"],
  chevron: ["M9 5l7 7-7 7"],
  expand: ["M6 9l6 6 6-6"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  info: ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z", "M12 11v6", "M12 7.5v.5"],
  success: ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z", "M8 12.5l3 3 5-6"],
  warning: ["M12 3.5L21.5 20h-19Z", "M12 10v4.5", "M12 17.5v.5"],
  danger: ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z", "M12 7v6", "M12 16.5v.5"],
  note: ["M4 5h16v11H9l-5 4Z", "M8 9h8", "M8 12h5"],
  retry: ["M19 12a7 7 0 1 1-2.05-4.95", "M19 4v4h-4"],
  person: ["M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z", "M4.5 20a7.5 7.5 0 0 1 15 0"],
  inbox: ["M4 13l2.5-8h11L20 13v6H4Z", "M4 13h5l1 2h4l1-2h5"],
  filter: ["M4 6h16", "M7 12h10", "M10 18h4"],
  folder: ["M3 6h7l2 2h9v11H3Z"],
} as const satisfies Record<string, readonly string[]>;

export type GlyphName = keyof typeof glyphStrokes;
