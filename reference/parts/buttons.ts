export type Tone = "primary" | "secondary" | "ghost" | "inverse" | "danger";
export type ButtonSize = "regular" | "small";

interface ToneRules {
  readonly fillsUnderPointer: boolean;
  readonly carriesChip: boolean;
}

export const toneRules: Readonly<Record<Tone, ToneRules>> = {
  primary: { fillsUnderPointer: false, carriesChip: true },
  secondary: { fillsUnderPointer: true, carriesChip: false },
  ghost: { fillsUnderPointer: true, carriesChip: false },
  inverse: { fillsUnderPointer: false, carriesChip: false },
  danger: { fillsUnderPointer: false, carriesChip: false },
};
