import type { Section } from "../../src/entry.ts";
import AvatarLive from "./avatar/AvatarLive.vue";
import AvatarSample from "./avatar/AvatarSample.vue";
import CopyLive from "./copy/CopyLive.vue";
import CopySample from "./copy/CopySample.vue";
import NoteLive from "./tag-note/NoteLive.vue";
import PanelLive from "./panel/PanelLive.vue";
import PanelSample from "./panel/PanelSample.vue";
import ProgressLive from "./progress/ProgressLive.vue";
import ProgressSample from "./progress/ProgressSample.vue";
import { barsByGrid, budget, failedWork, shares, tones, work } from "./progress/samples.ts";
import { comparison, grid, pressableStates } from "../../parts/states.ts";
import { statuses } from "../../parts/statuses.ts";
import SettingsLive from "./settings/SettingsLive.vue";
import SettingsSample from "./settings/SettingsSample.vue";
import SkeletonLive from "./skeleton/SkeletonLive.vue";
import SkeletonSample from "./skeleton/SkeletonSample.vue";
import StatSample from "./stats/StatSample.vue";
import StatsLive from "./stats/StatsLive.vue";
import StatusLive from "./status/StatusLive.vue";
import StatusSample from "./status/StatusSample.vue";
import TagNoteSample from "./tag-note/TagNoteSample.vue";
import "./content-feedback.css";

const avatarStates = [...pressableStates, "Selected"] as const;
const rest = ["Rest"] as const;

export default [
  {
    title: "Content and feedback",
    entries: [
      {
        id: "panel",
        label: "Panels",
        name: "Panel, SectionTitle, Eyebrow",
        rule: "A panel sits on surface with a border and the soft shadow and never nests. An interactive panel takes the text state layer on hover and press, with its chevron at the far edge; an expandable one lays it only over its rounded header, inset in the panel, opens with spatial.default and fades its content with effects.default.",
        sample: PanelSample,
        sizes: [
          { title: "Static", variants: ["Panel", "SectionTitle", "SectionTitle with icon", "Eyebrow"], states: rest, width: "own" },
          { title: "Interactive panel", variants: ["Lift"], states: pressableStates, width: "own" },
          { title: "Expandable panel", variants: ["Collapsed", "Expanded"], states: pressableStates, width: "own" },
        ],
        live: {
          prompt: "Lift and open a panel",
          instruction: "Hover or focus the library panel, then open and close Downloads.",
          component: PanelLive,
          replayable: true,
          containsPanel: true,
        },
      },
      {
        id: "settings-section",
        label: "Settings",
        name: "SettingsSection, SettingRow, SettingRowSkeleton",
        rule: "A heading aligned with the row text over a divided panel of rows: a chevron opens, a dropdown opens the Select menu from anywhere on the row, a switch toggles, and the control stacks below the copy when space runs out. The skeleton row keeps the same footprint.",
        sample: SettingsSample,
        sizes: [
          { title: "SettingRow", variants: ["Chevron", "Dropdown", "Switch", "Stacked"], states: pressableStates, width: "own" },
          { title: "SettingRowSkeleton", variants: ["Chevron", "Dropdown", "Switch"], states: rest, width: "own" },
          { title: "SettingsSection", variants: ["Collapsed", "Expanded"], states: pressableStates, width: "own" },
        ],
        live: {
          prompt: "Change a setting",
          instruction: "Open the section, flip Wi-Fi only, then reload and watch the skeleton rows fade in after the delay.",
          component: SettingsLive,
          replayable: true,
          containsPanel: true,
        },
      },
      {
        id: "tag-note",
        label: "Tags and notes",
        name: "Tag, Note",
        rule: "A Tag is a compact fact on surface-2, plain, mono or in a status tone. A Note pairs an icon with a sentence; danger uses its soft tint and border and keeps the retry outside it.",
        sample: TagNoteSample,
        sizes: [
          { title: "Tag", variants: ["Plain", "Mono", "Success", "Warning", "Info", "Paused", "Danger"], states: rest, width: "fixed" },
          { title: "Note", variants: ["Neutral", "Success", "Warning", "Info", "Danger"], states: ["Sentence", "With retry"], width: "own" },
          { title: "Retry", variants: ["Inside a note", "Below a danger note"], states: pressableStates, width: "fixed" },
          { title: "Dismiss", variants: ["Neutral", "Danger"], states: pressableStates, width: "fixed" },
        ],
        live: {
          prompt: "Show and dismiss a note",
          instruction: "Change the tone, dismiss the note, then show it again.",
          component: NoteLive,
          replayable: true,
        },
      },
      {
        id: "status-label",
        label: "Status",
        name: "StatusDot, StatusLabel, RunningLine",
        rule: "Every dot is solid in its -text colour on a halo in its -soft colour and comes with words in the same -text colour. Unconfigured is a hollow ring without a halo, and nothing pulses.",
        sample: StatusSample,
        sizes: [
          { title: "StatusLabel", variants: statuses, states: rest, width: "own" },
          { title: "RunningLine", variants: ["Syncing"], states: rest, width: "own" },
        ],
        live: {
          prompt: "Change a status",
          instruction: "Step through the statuses and watch the colour and mark change.",
          component: StatusLive,
          replayable: true,
        },
      },
      {
        id: "stat-grid",
        label: "Stats",
        name: "StatGrid, InlineStat, LiveNumber",
        rule: "Values pair with labels in tabular figures. A dash means missing and zero means measured zero; a LiveNumber counts to its new value without overshoot.",
        sample: StatSample,
        sizes: [{ title: "Value", variants: ["StatGrid", "InlineStat"], states: ["Value", "Missing", "Measured zero"], width: "fixed" }],
        live: {
          prompt: "Count to a new value",
          instruction: "Add films and watch both numbers count up; replay to start from the first count.",
          component: StatsLive,
          replayable: true,
        },
      },
      {
        id: "progress-bar",
        label: "Progress bars",
        name: "ProgressBar",
        rule: "Shows work or a limit whose total is known: a fill, a gap and a surface-3 track ending in a stop dot. Work uses the accent; a limit uses success, warning or danger, always with a word. The fill moves with effects.default and never overshoots.",
        sample: ProgressSample,
        sizes: [
          grid("Tones", tones, shares, "own"),
          ...Object.entries(barsByGrid).map(([title, bars]) => comparison(title, [budget], Object.keys(bars), "own")),
          comparison("Failed work", [work], Object.keys(failedWork), "own"),
          comparison("Right to left", ["Accent"], Object.keys(shares), "own"),
        ],
        live: {
          prompt: "Move the bars",
          instruction: "Import more films, spend past the limit, then switch to right to left.",
          component: ProgressLive,
          replayable: true,
        },
      },
      {
        id: "avatar",
        label: "Avatars",
        name: "Avatar, ImageTile, ProviderLogo",
        rule: "Circles of 48 or 36 in rows and a rounded 56 tile in detail, with a stable initial or icon when the image is missing. Selection draws a solid accent outline with a contrasting inner line.",
        sample: AvatarSample,
        sizes: [
          { title: "Row · 48", variants: ["Image", "Initial", "Icon"], states: avatarStates, width: "fixed" },
          { title: "Row · 36", variants: ["Image", "Initial", "Icon"], states: avatarStates, width: "fixed" },
          { title: "Detail · 56", variants: ["Image", "Labelled", "Icon"], states: avatarStates, width: "fixed" },
          { title: "ProviderLogo", variants: ["Frame", "Fallback"], states: rest, width: "fixed" },
        ],
        live: {
          prompt: "Select and replace a picture",
          instruction: "Select the avatar, replace its picture and change it between row and detail size.",
          component: AvatarLive,
          replayable: true,
        },
      },
      {
        id: "skeleton",
        label: "Loading and empty",
        name: "Skeleton, ListSkeleton, EmptyState",
        rule: "Placeholders wait for the skeleton delay and match the content footprint. Empty content gets an icon, heading, next step and an AddButton; filtered results the same layout naming the filter, with Clear filter; partial content a Note; total failure a tonal retry.",
        sample: SkeletonSample,
        sizes: [
          { title: "Placeholders", variants: ["Skeleton", "ListSkeleton"], states: rest, width: "own" },
          { title: "EmptyState", variants: ["Empty", "Filtered", "Failed"], states: pressableStates, width: "own" },
          { title: "Partial content", variants: ["Partial"], states: rest, width: "own" },
        ],
        live: {
          prompt: "Load a list",
          instruction: "Reload to start a load, then finish or fail it, filter the list and clear the filter.",
          component: SkeletonLive,
          replayable: true,
        },
      },
      {
        id: "copy-button",
        label: "Copy and code",
        name: "CopyButton, CodeBlock",
        rule: "Copy sits after a mono value and confirms with a check it holds for the copy feedback time; a failure shows a Note. A CodeBlock scrolls sideways, may carry a language and copy header, and sinks into a panel it sits in.",
        sample: CopySample,
        sizes: [
          { title: "CopyButton", variants: ["After a mono value"], states: [...pressableStates, "Copied", "Failed"], width: "fixed" },
          { title: "CodeBlock", variants: ["On its own", "Inside a panel"], states: ["Body only", "With header", "Copy failed"], width: "own" },
        ],
        live: {
          prompt: "Copy a value",
          instruction: "Copy the pairing code or the command and watch the check hold, then fade back. Refuse the clipboard to see the failure note.",
          component: CopyLive,
          replayable: true,
          containsPanel: true,
        },
      },
    ],
  },
] satisfies Section;
