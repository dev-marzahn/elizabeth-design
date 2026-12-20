export const qualities = ["Original", "High", "Data saver"] as const;

export const storageRow = { kind: "chevron", title: "Storage", explanation: "Two drives, 3.1 TB free" } as const;
export const qualityRow = { kind: "dropdown", title: "Quality", explanation: "Higher quality takes more space" } as const;
export const wifiRow = { kind: "switch", title: "Wi-Fi only", explanation: "Downloads wait for Wi-Fi" } as const;
