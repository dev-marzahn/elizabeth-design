import "./section.css";
import type { Section } from "../../src/entry.ts";
import AddButtonLive from "./button/AddButtonLive.vue";
import AddButtonSample from "./button/AddButtonSample.vue";
import ButtonLive from "./button/ButtonLive.vue";
import ButtonSample from "./button/ButtonSample.vue";
import IconButtonLive from "./button/IconButtonLive.vue";
import IconButtonSample from "./button/IconButtonSample.vue";
import { addButtonSizes, buttonForms, buttonStates, buttonTones, iconButtonGrids } from "./button/tones.ts";
import ChoiceSample from "./choices/ChoiceSample.vue";
import ChoicesLive from "./choices/ChoicesLive.vue";
import { choiceVariants } from "./choices/choices.ts";
import ControlSizesSample from "./control-sizes/ControlSizesSample.vue";
import { controlSizes, rowsOfControls } from "./control-sizes/sizes.ts";
import FieldLive from "./field/FieldLive.vue";
import FieldSample from "./field/FieldSample.vue";
import { fieldGrids } from "./field/fields.ts";
import { comparison, grid, interactionStates, typingStates } from "../../parts/states.ts";
import { kbdStates, kbdVariants, searchVariants } from "./search/scope.ts";
import SearchLive from "./search/SearchLive.vue";
import SearchSample from "./search/SearchSample.vue";
import SegmentedLive from "./segmented/SegmentedLive.vue";
import SegmentedSample from "./segmented/SegmentedSample.vue";
import { segmentGrids } from "./segmented/segments.ts";
import SliderLive from "./slider/SliderLive.vue";
import SliderSample from "./slider/SliderSample.vue";
import { sliderVariants } from "./slider/sliders.ts";

export default [
  {
    title: "Actions and inputs",
    entries: [
      {
        id: "button",
        label: "Buttons",
        name: "Button",
        rule: "Every variant shares one shape, round unless a layout asks for square, at XS 32, S 40 or M 56, with one filled commit per view. Hover, focus and press lay the content colour over the fill; a press steps the corners down one step and never moves the target.",
        sample: ButtonSample,
        sizes: Object.keys(buttonForms).map((form) => grid(form, buttonTones, buttonStates, "fixed")),
        live: {
          prompt: "Hold Save",
          instruction: "Hold it with the pointer or Space to see the pressed shape and fill; release to let them spring back. Replay presses and releases it without saving.",
          component: ButtonLive,
          replayable: true,
        },
      },
      {
        id: "icon-button",
        label: "Icon buttons",
        name: "IconButton, BackButton",
        rule: "Button tones at XS 32, S 40 or M 56 without a chip, narrow, uniform or wide, always with a label and tooltip. A toggle fills its icon when on: text turns accent, a container takes its tone and squares its corners, never an outline. BackButton is one text target with the arrow before the destination.",
        sample: IconButtonSample,
        sizes: Object.entries(iconButtonGrids).map(([title, layout]) => grid(title, layout.variants, interactionStates, "fixed")),
        live: {
          prompt: "Pin the chat",
          instruction: "Press Pin to toggle it and watch the icon fill; hold it to see the corners tighten. Replay presses Pin without toggling it.",
          component: IconButtonLive,
          replayable: true,
        },
      },
      {
        id: "add-button",
        label: "Add button",
        name: "AddButton",
        rule: "Creates the first or next item of a collection: a full-width action at Button heights with a dashed border-strong edge, brand corners, a leading plus and a text verb. Hover, focus and press lay the text state layer over it.",
        sample: AddButtonSample,
        sizes: [grid("AddButton", addButtonSizes, interactionStates, "own")],
        live: {
          prompt: "Create a preset",
          instruction: "Press it with the pointer, Enter or Space to create presets. Replay clears them.",
          component: AddButtonLive,
          replayable: true,
        },
      },
      {
        id: "choices",
        label: "Selection controls",
        name: "Switch, Checkbox, Radio",
        rule: "The labelled row is one target, but only the control reacts: a round state layer behind the mark or thumb, and the focus ring around it. Off is a text-muted outline on surface-2, text-subtle for the switch; on is accent with an accent-fg thumb or mark that moves or scales into place, and a pressed thumb grows. An invalid checkbox turns danger; disabled greys the mark rather than fading the accent.",
        sample: ChoiceSample,
        sizes: [grid("Choices", choiceVariants, interactionStates, "fixed")],
        live: {
          prompt: "Set notifications",
          instruction: "Flip the switch, tick one notification to see All turn mixed, and pick a theme. Each row toggles from anywhere on it, by pointer or Space.",
          component: ChoicesLive,
          replayable: false,
        },
      },
      {
        id: "field-input-select",
        label: "Text fields",
        name: "Field, Input, Select",
        rule: "A filled, rounded field with the label inside: it rests in the middle when empty and rises above the value on focus or input. Hover adds a state layer; focus turns the fill to surface with an accent edge. A hint sits below and an error replaces it. Invalid fills the field with danger-container. Select follows the field, shows its value and arrow, and opens with Popover motion.",
        sample: FieldSample,
        sizes: Object.entries(fieldGrids).map(([title, table]) => grid(title, table.variants, table.states, "own")),
        live: {
          prompt: "Name the report",
          instruction: "Clear the name to see the error grow in below it, then type to dismiss it. Open Region with the pointer or the arrow keys and pick with Enter.",
          component: FieldLive,
          replayable: false,
        },
      },
      {
        id: "slider",
        label: "Sliders",
        name: "Slider",
        rule: "The label, bounds and an editable value with units frame an accent bar handle held clear of a thick track: accent before it, accent-container after it with an accent stop dot. Pressing narrows the handle and shows the value in a bubble. Unset draws the whole track accent-container with no handle; an out-of-range value stays readable until edited.",
        sample: SliderSample,
        sizes: [grid("Slider", sliderVariants, interactionStates, "own")],
        live: {
          prompt: "Set a budget",
          instruction: "Drag the handle and it follows the pointer; press an arrow key or type an amount and it springs to the new value; the × beside the amount or Delete clears it. The budget starts out of range, the alert unset.",
          component: SliderLive,
          replayable: false,
        },
      },
      {
        id: "search",
        label: "Search",
        name: "SearchInput, Kbd",
        rule: "A pill-shaped field without a label: a search icon and a pluralised scope hint name what is searched. Clear fades in once there is text; Escape clears first, then leaves. The shortcut hint works from anywhere outside a text field and fades out while the field has focus. Kbd is a static mono hint with modifier symbols named for screen readers. Its keys are lighter than the field in a search, lighter than the background on bg-alt, and sunken elsewhere.",
        sample: SearchSample,
        sizes: [grid("SearchInput", searchVariants, typingStates, "own"), grid("Kbd", kbdVariants, kbdStates, "fixed")],
        live: {
          prompt: "Search projects",
          instruction: "Press / to jump into the search, type to filter and watch Clear fade in. Press Escape once to clear, again to leave the field.",
          component: SearchLive,
          replayable: false,
        },
      },
      {
        id: "segmented",
        label: "Segmented and chips",
        name: "Segmented, FilterChip",
        rule: "Segmented sets one flat, bright active tab with an accent notch on a container-high track, sliding and resizing it between options while the notch stretches; state layers mark hover and press, and a press tightens the tab's corners. FilterChip is an outlined toggle or picker that turns accent-soft with a filled icon when on.",
        sample: SegmentedSample,
        sizes: Object.entries(segmentGrids).map(([title, layout]) => grid(title, layout.variants, interactionStates, "fixed")),
        live: {
          prompt: "Filter the activity",
          instruction: "Pick a period and watch the segment slide and resize; on a narrow screen the active tab scrolls into view. Star the filter or open Owner to pick someone. Replay moves to the next period.",
          component: SegmentedLive,
          replayable: true,
        },
      },
      {
        id: "control-sizes",
        label: "Control sizes",
        name: "Control sizes",
        rule: "Controls of one size are equally high on every screen: XS 32, S 40 or M 56, with S the default. The screen changes only the tap area, at least 48 on touch and 32 dense, and it reaches past a smaller control.",
        sample: ControlSizesSample,
        sizes: Object.keys(controlSizes).map((size) => comparison(size, rowsOfControls, ["Rest"], "own")),
      },
    ],
  },
] satisfies Section;
