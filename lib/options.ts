import type { Commitment, FirstPutt, Focus, Gir, PuttCount, TeeShot, UpAndDown } from "./types";

export const teeShotOptions: { value: TeeShot; label: string }[] = [
  { value: "fairway", label: "Fairway" },
  { value: "miss_left", label: "Miss Left" },
  { value: "miss_right", label: "Miss Right" },
  { value: "penalty", label: "Penalty" },
  { value: "not_applicable", label: "Not Applicable" }
];

export const girOptions: { value: Gir; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" }
];

export const upAndDownOptions: { value: UpAndDown; label: string }[] = [
  { value: "made", label: "Made" },
  { value: "missed", label: "Missed" },
  { value: "not_applicable", label: "Not Applicable" }
];

export const puttOptions: { value: PuttCount; label: string }[] = [
  { value: "0", label: "0" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3+", label: "3+" }
];

export const firstPuttOptions: { value: FirstPutt; label: string }[] = [
  { value: "holed", label: "Holed" },
  { value: "short", label: "Short" },
  { value: "long", label: "Long" },
  { value: "not_applicable", label: "Not Applicable" }
];

export const commitmentOptions: { value: Commitment; label: string }[] = [
  { value: "A", label: "A = Fully Committed" },
  { value: "B", label: "B = Mostly Committed" },
  { value: "C", label: "C = Distracted / Thinking Mechanics" }
];

export const focusOptions: { value: Focus; label: string }[] = [
  { value: "target_focused", label: "Target Focused" },
  { value: "swing_thought_present", label: "Swing Thought Present" }
];

export function labelFor<T extends string>(options: { value: T; label: string }[], value: T) {
  return options.find((option) => option.value === value)?.label ?? value;
}
