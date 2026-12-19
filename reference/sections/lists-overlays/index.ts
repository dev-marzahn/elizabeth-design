import "./section.css";
import type { Section } from "../../src/entry.ts";
import ListsLive from "./lists/ListsLive.vue";
import ListsSample from "./lists/ListsSample.vue";
import { listTables } from "./lists/rows.ts";
import { navigationTables } from "./navigation/destinations.ts";
import NavigationLive from "./navigation/NavigationLive.vue";
import NavigationSample from "./navigation/NavigationSample.vue";
import ChoiceLive from "./choice/ChoiceLive.vue";
import ChoiceSample from "./choice/ChoiceSample.vue";
import { choiceTables } from "./choice/choices.ts";
import DialogLive from "./dialog/DialogLive.vue";
import DialogSample from "./dialog/DialogSample.vue";
import { dialogTables } from "./dialog/surfaces.ts";
import { popoverTables } from "./popover/menu.ts";
import PopoverLive from "./popover/PopoverLive.vue";
import PopoverSample from "./popover/PopoverSample.vue";
import { comparison } from "../../parts/states.ts";
import SnackbarLive from "./snackbar/SnackbarLive.vue";
import SnackbarSample from "./snackbar/SnackbarSample.vue";
import { workbenchTables } from "./workbench/items.ts";
import WorkbenchLive from "./workbench/WorkbenchLive.vue";
import WorkbenchSample from "./workbench/WorkbenchSample.vue";

export default [
  {
    title: "Lists and navigation",
    entries: [
      {
        id: "list-group",
        label: "Lists",
        name: "ListGroup, ListRow, ListAddRow",
        rule: "Label groups, allow a danger tone and omit empty groups. Rows keep a leading image and name, an optional excerpt and status, then a time or one independent action. Selection is tint, ring and a start mark; a live change highlights once.",
        sample: ListsSample,
        sizes: Object.values(listTables),
        live: {
          prompt: "Pick, add and remove rows",
          instruction: "Select a row, add a source, or remove the failing row and its group goes. Search to hide the add row. Replay restores the list and highlights a live change.",
          component: ListsLive,
          replayable: true,
        },
      },
      {
        id: "workbench-list",
        label: "List and detail",
        name: "WorkbenchList, WorkbenchDetail",
        rule: "The shared list and detail frame only: a pane beside a flexible canvas on wide layouts, list or detail on narrow ones with Back to the list. Each app keeps its own workflow inside it.",
        sample: WorkbenchSample,
        sizes: Object.values(workbenchTables),
        live: {
          prompt: "Move through the frame",
          instruction: "Pick a source, search or change the scope. Replay moves the selection out of sight and the list scrolls it into view. Switch to Narrow for the full-page change and Back.",
          component: WorkbenchLive,
          replayable: true,
          containsPanel: true,
        },
      },
      {
        id: "top-bar",
        label: "Navigation",
        name: "TopBar, Rail, NavigationBar",
        rule: "A top bar carries the title or a breadcrumb and a few actions. A rail lists destinations on wide layouts and collapses to icons with their labels beneath; a navigation bar takes its place on narrow ones. The current destination is tint, accent text and a filled icon.",
        sample: NavigationSample,
        sizes: Object.values(navigationTables),
        live: {
          prompt: "Move between destinations",
          instruction: "Pick a destination, collapse the rail from the menu button, or switch to the navigation bar.",
          component: NavigationLive,
          replayable: false,
        },
      },
    ],
  },
  {
    title: "Overlays",
    entries: [
      {
        id: "popover",
        label: "Menus and tooltips",
        name: "Popover, MenuItem, Tooltip",
        rule: "Popovers anchor to their trigger and expand from it. Menu rows carry a leading icon and verb, an optional check or the danger tone. Arrows move, Enter picks, Escape dismisses and returns focus. Tooltips are inverse, show on hover or focus and hold no actions.",
        sample: PopoverSample,
        sizes: Object.values(popoverTables),
        live: {
          prompt: "Open the menu",
          instruction: "Open Actions with a click or the arrow keys, move with the arrows and pick with Enter; Escape closes. Hover or focus the pin for its tooltip.",
          component: PopoverLive,
          replayable: false,
        },
      },
      {
        id: "dialog",
        label: "Dialogs and sheets",
        name: "Dialog, ConfirmDialog, Sheet, Drawer",
        rule: "A centred prompt, a bottom sheet, an end drawer or a standing panel. Overlays rise above a scrim with elevation, except scrim-only sheets. Dialogs and standing panels scale in; sheets and drawers slide from their edge; scrims fade.",
        sample: DialogSample,
        sizes: Object.values(dialogTables),
        live: {
          prompt: "Open each overlay",
          instruction: "Open each one and close it with its actions, Escape or the scrim; expand the bottom sheet with Show more. Replay opens the dialog.",
          component: DialogLive,
          replayable: true,
        },
      },
      {
        id: "choice-sheet",
        label: "Choice sheets",
        name: "ChoiceSheet, ModelPicker",
        rule: "A Sheet of Select option rows: a tinted row and a check mark the current choice; long lists take ListGroup labels and a SearchInput. Loading, no results and retry show in place. A pick commits; Cancel leaves the choice as it was.",
        sample: ChoiceSample,
        sizes: Object.values(choiceTables),
        live: {
          prompt: "Pick a sort order or a model",
          instruction: "Open either sheet and pick to commit, or Cancel to keep the choice. Search the models for something missing to see no results in place.",
          component: ChoiceLive,
          replayable: false,
        },
      },
      {
        id: "snackbar",
        label: "Snackbar",
        name: "Snackbar",
        rule: "An inverse surface for a transient result, with an optional inverse-accent text Button and a close IconButton. It slides in and out and is announced once without taking focus. Without an action it leaves on its own after a pause that hover and focus hold; with one it stays until its action, its close button or Escape.",
        sample: SnackbarSample,
        sizes: [comparison("Snackbar", ["Message", "With action"], ["Rest", "Hover", "Focus", "Pressed"], "fixed")],
        live: {
          prompt: "Archive and undo",
          instruction: "Archive Margaret, then Undo or close the snackbar. Replay shows it again.",
          component: SnackbarLive,
          replayable: true,
        },
      },
    ],
  },
] satisfies Section;
