# Component catalogue

Build each component in the app’s own kit. Use the same component for the same task. See [design tokens](design.md) for colours, dimensions, type and motion.

## Shared states

Apply these rules to every interactive variant, including actions inside a static component. Each entry below adds to these defaults. Static content has no press, keyboard focus, disabled state or animation of its own unless specified.

- Give each control an accessible name. Centre its visual in a distinct target of at least 48 touch or 32 dense. Mirror start and end in right-to-left layouts.
- From rest, show `surface-2` on hover and `surface-3` on press. Press takes precedence. On release or cancellation return to the current hover or rest state. Use `standard` for these changes and selection. Filled controls use the colours below.
- Show keyboard focus with `focus`: a solid `accent` outline 2 units wide, offset 2 outside the clip. Use `inverse-accent` on inverse surfaces. Keep focus visible through press and selection.
- Preserve selection through input. Expose selected semantics and show a filled icon, mark, underline or solid leading stroke in addition to tint. Keep labels legible throughout.
- Disable at 0.38 alpha without shadow, interaction fills or events. While busy, keep the action’s width, announce progress and reject repeats. Announce results without moving focus. Keep failed edits in place.
- Start related changes together. Under reduced motion show the final state without repeats; leave running indicators steady.

## Actions and inputs

### Button

Place the label before the trailing action icon. Use regular height 40 or small 32. Offer one primary commit per view.

| Variant | Rest | Hover and press (`standard`) |
| --- | --- | --- |
| Primary | `pill`, `accent` with `accent-fg`, 28-unit round `accent-chip` behind the icon. Flat or raised with `warm`. | `accent-hover` with `accent-fg` |
| Secondary | `surface`, `border-strong`, `soft` shadow | Shared fills |
| Ghost | Transparent, `text-muted` | Shared fills |
| Inverse | `inverse` with `inverse-fg` | Keep colours and underline on interaction |
| Danger | `danger` with `on-danger`, only to confirm destruction | `danger-text` with `on-danger` |

### IconButton, BackButton

Use Button tones and `standard` feedback at 40 or 32 without a chip. Supply a label and tooltip. For toggles fill the icon when on. BackButton has one ghost target with the arrow before the optional destination.

### Switch, Checkbox, Radio

Make the labelled row one target or label the standalone control. Off, use `text-subtle` outline and thumb on `surface-2`. On, use `accent` with an `accent-fg` mark or thumb and `accent-hover` on hover or press. Change position or mark with `standard` as well as colour. Checkbox is a 16-unit square with a dash for mixed. Allow one Radio per group to be selected.

### Field, Input, Select

Keep a persistent label and optional hint above or beside single-line, multiline, masked, read-only or picker content. Use `surface` and `border-strong`. Retain a label or icon and use a `text-subtle` outline where the boundary identifies the control. Show 2-unit `accent` focus and `standard` interaction feedback. Mark invalid input with a `danger-text` icon and a specific error below. Show the Select value and dropdown arrow; disable picking while loading or empty.

### Slider

Show the label, minimum, maximum and editable actual value with units. Keep out-of-range values readable until edited. Separate the `accent` thumb from the active `accent` track with a panel-coloured ring. Use `text-subtle` for the remainder. For unset values, say so and draw the entire track in `text-subtle` without a thumb. Maintain 3:1 track contrast against the panel before focus. Use `standard` for interaction feedback, keeping the thumb with the input.

### SearchInput, Kbd

Show a search icon and pluralised scope hint. Offer Clear only for nonempty input, with `standard` feedback. Escape clears first, then blurs. Set Kbd as a static mono shortcut hint on sunken fill.

### Segmented, FilterChip

Segmented has one active tab raised with `soft` on a `surface-2` track. Use `text` for the active label and `text-muted` elsewhere. Add a subtle underline if shape alone is ambiguous. Keep the visual at least 30 high, slide the segment with `emphasized` and scroll the active tab into view.

Use FilterChip as an independent toggle or picker trigger, 32 high or 28 dense. Outline when off. When on, use `accent-soft`, a filled icon and `accent-text`. Use `standard` for input feedback on both controls.

## Content and feedback

### Panel, SectionTitle, Eyebrow

Use `surface`, `border` and `soft` shadow. Never nest panels. For interactive lift use `elevated` with `standard` feedback. Set a free SectionTitle in `titleLarge` with an optional icon. Keep Eyebrow a subdued `labelMedium` below heading prominence.

### SettingsSection, SettingRow, SettingRowSkeleton

Place the heading above a divided panel or grouped list. Pair the row title and wrapping explanation with a trailing control, stacking it below if space runs out. A chevron opens, a dropdown chooses and a switch toggles. Use `standard` for the active target. Match the text and control footprint in SettingRowSkeleton and follow Skeleton timing.

### Tag, Note

Use Tag for a compact fact on `surface-2`, with optional mono text or a named status `-text` tone. Pair a Note icon with a sentence in neutral, success, warning, info or danger tone. Offer retry with `standard` feedback where useful. For danger use `danger-soft` and `danger-border`; place the action outside the tint if needed for contrast.

### StatusDot, StatusLabel, RunningLine

Pair each dot with words. Map working to success, degraded to warning, failure to danger, paused to paused and ready to info. Use the matching `-text` colour for meaningful marks and labels. Draw unconfigured as a hollow `text-subtle` ring and pending as a static `accent` dot with halo. RunningLine uses an 8-unit dot in a 14-unit slot and an `accent-text` verb. No decorative pulse.

### StatGrid, InlineStat, LiveNumber

Pair values with labels in a grid or inline. Use tabular figures and a dash for missing values, reserving zero for measured zero. Count LiveNumber to a changed value with `emphasized`. Announce the final value once.

### Avatar, ImageTile, ProviderLogo

Use circles of 48 or 36 in rows and a rounded 56-unit tile in detail. For missing or failed images show a stable initial or icon. Put picture labels over `picture-shade`. For selectable images use `standard` feedback and a solid `accent` selection outline with a contrasting inner line. Move a small shared picture with `spatialFast`.

### Skeleton, ListSkeleton, EmptyState

Wait 300 ms before showing static placeholders matching the content footprint. Use `standard` for the fade without moving content on first load. For empty content show an icon, heading, next step and action. For filtered empty results show a muted explanation and Clear. Keep usable partial or offline content with a Note. On total failure replace placeholders with retry. Actions use `standard`.

### CopyButton, CodeBlock

Place Copy after a mono value. Use `standard` press feedback, show a check for 1200 ms on success, then restore the icon. Show a Note on failure. Give CodeBlock a horizontally scrollable body and optional language and copy header. Use a panel on its own or a sunken body inside an existing panel.

## Lists and navigation

### ListGroup, ListRow, ListAddRow

Label groups, allow a danger tone and omit empty groups. Keep rows at least 72 high on touch or 56 dense. Include a leading image and name, optional excerpt and status, then a time or independent action. For selection use `accent-soft`, a 1-unit inner `accent-ring` and solid `accent` start mark. Use `standard` for input and `live-flash` once for a live change. Give the add row a dashed edge, plus and verb. Hide it during search.

### WorkbenchList, WorkbenchDetail

On wide layouts keep a 330-unit `pane` beside the flexible canvas. Scroll the selection into view. On narrow layouts show list or detail; Back restores the list. Allow search, scope and a hint footer. Before selection show an overview or EmptyState. Scroll the detail header’s tile, name, metadata and actions with content. Use `standard` for row feedback, `screen` for slides, `spatial` for the name and detail rise, `effectsFast` for outgoing fades and `effects` for incoming fades.

### TopBar, Rail, NavigationBar

Pair the title or breadcrumb with trailing actions. Use `bg-alt` for a wide Rail with labels or icons with tooltips. On narrow layouts use a bar or drawer as the app requires. Mark the current destination with a filled `accent-text` icon on `accent-soft` and a text label. Use `standard` for interaction and selection.

## Overlays

### Popover, MenuItem, Tooltip

Anchor to the trigger within the viewport. Use `enter` and `exit`. Give menu rows a leading icon and verb, optional check or `danger-text`, and `standard` feedback. Arrows move focus, Enter picks, Escape dismisses and restores trigger focus. Show an inverse Tooltip on hover or focus without actions.

### Dialog, ConfirmDialog, Sheet, Drawer

Use a centred prompt, bottom sheet, end drawer or standing panel. Raise overlays above a `scrim` with `elev` except scrim-only sheets. Use `enter` and `exit` for appearance and dismissal, `screen` for sliding edges and `standard` for actions.

Label by title. Trap focus in the top modal and restore it on close. Let Escape, Back or a scrim press dismiss only when safe. In ConfirmDialog focus Cancel first, use a primary or danger commit and lock dismissal during irreversible work.

### ChoiceSheet, ModelPicker

Follow Sheet focus and motion. Mark the current choice with a check. Group long lists and offer search. Show loading, no results or retry in place. Use `standard` row feedback. Commit on pick; Cancel leaves the choice intact.

### Snackbar

Use `inverse` for a transient result with an optional `inverse-accent` action and matching focus outline. On hover and press, keep the `inverse` fill and `inverse-accent` text. Underline the action with `standard` motion. Use `enter` and `exit` for the Snackbar. Announce once without taking focus. Keep the action reachable and provide another route to recovery.

## What stays in each app

The shared list and detail layout does not prescribe either app’s workbench workflow. Use components where the app needs them; sharing a component does not require adding a feature.

**Regent** owns its workbench’s status-first overview and ordering, overview row, many-kind radio grid, header stats, mobile drawer, ProviderLogo assets, live data subscriptions, key rotation, model grouping and multi-step selection. Its web utilities stay local: `useListKeyboard` handles arrows or j/k, slash search, Enter and Escape outside fields and modals; `useFlashOnChange` triggers `live-flash` on version change; `cn` composes classes.

**Gloriana** owns its crown, bottom destinations, medium rail, expanded workbench, per-destination stacks and predictive Back (`scrub`). Character grids, Folder paths, Tags editor, favourites, drag reorder, pronoun forms, Default mark, avatar gradients and full-screen preview stay local.

Gloriana builds its chat header, bubbles, quote and narration spans, composer, shortcut strip, Swipe controls, side panel and streaming cursor from shared primitives. Never animate individual words. User Themes override defaults globally, then per chat. Gloriana handles native rendering, keyboard insets, save/discard and offline behaviour.
