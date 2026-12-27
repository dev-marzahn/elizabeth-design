# Elizabeth Design

Use the accent for the main action and the current location. Put work on raised surfaces, set names and reading in serif, and give each status a word. Prefer editing in place. Keep the list in sight when space allows.

Choose the app’s accent set separately from light or dark mode. Use the same token names in all four themes. Take values from the [pinned output](../README.md#pin-a-release-in-an-app), not a screenshot. See the [component catalogue](catalogue.md) for states and behaviour.

## Colour

### Accent sets

Regent uses dusty rose (`#A44964` in [light mode](../tokens/regent/light.json)). Gloriana takes its purple from its icon.

Use `accent` for fills, graphics and focus, and `accent-fg` for content on an accent fill. Follow the [state-layer rule](catalogue.md#shared-states) for interaction. Use `accent-text` for words on neutral surfaces or `accent-soft`. Keep soft fills opaque so nesting cannot change contrast. Edge them with `accent-ring`, never the focus indicator. Reserve `accent-chip` for an icon on an accent button: the icon can meet graphical contrast where text would fail. On `inverse`, use `inverse-fg` for content and `inverse-accent` for actions and their focus outlines.

### Neutrals

Regent’s warm stone is the source ramp. Generate every other app’s neutrals from it so a cooler accent sits on cooler beige without losing the lightness hierarchy or needing a hand-picked palette.

1. In each mode, compute `warmth = cos(hue − 75°)` for Regent’s and the app’s `accent`, using OKLCH hue in degrees. The stone leans towards beige-yellow at 75°.
2. Compute `share = 1 − (warmth(Regent) − warmth(app)) / 2`. A warmer accent than rose can take the share above 1.
3. Keep each source neutral’s OKLCH lightness and hue. Multiply chroma by the share, except below 0.0005 where the source passes through unchanged. Convert back to sRGB and round to 8-bit channels. Check contrast again after rounding.

| Role | Neutrals |
| --- | --- |
| Canvas, rail, list | `bg`, `bg-alt`, `pane` |
| Raised, hover or track or field, press or progress track | `surface`, `surface-2`, `surface-3` |
| Names and values, secondary lines, hints | `text`, `text-muted`, `text-subtle` |
| On muted or subtle fills | `on-neutral` |
| Control edges, panels, inner dividers | `border-strong`, `border`, `border-subtle` |
| Feedback, backdrop, off state, shadows | `inverse`, `inverse-fg`, `scrim`, `paused`, `shadow-ink` |

Choose a container by role, from `container-lowest` through `container-highest`, or by brightness (`container-dim` and `container-bright`). See the aliases in [light](../tokens/light.json) and [dark](../tokens/dark.json) mode.

Keep fixed colours unchanged across modes. The primary set includes `primary-fixed`, `primary-fixed-dim`, `on-primary-fixed` and `on-primary-fixed-variant`. Use the same naming pattern for secondary and tertiary colours.

### Status and contrast

Use `success`, `warning`, `info` and `paused` only as decorative fills. Use `success-text`, `warning-text`, `info-text` and `paused-text` for meaningful symbols and words, and `success-soft`, `warning-soft`, `info-soft` and `paused-soft` for the halo behind a status mark. Fill a [progress bar](catalogue.md#progressbar) for a limit with `success-text`, `warning-text` or `danger-text`. Use `danger-text` for errors, `danger-soft` and `danger-border` for failure panels, `on-danger` on `danger`, and `on-danger-container` on `danger-container` for tonal destructive actions and [fields in error](catalogue.md#field-input-select). Use `on-accent-container` on `accent-container` for tonal actions. For picture labels use `on-avatar` over `picture-shade` at the opacity specified in the mode’s token description.

Check each pair in every theme, including intermediate states. Require WCAG AA ratios of 4.5:1 for text and 3:1 for controls, graphics and focus before rounding ratios. For chip icons, use the actual button fill as the base for the [contrast calculation](../CONTRIBUTING.md#add-or-change-a-token). Apply alpha to the named colour, not the whole control. Decorative borders, shadows, halos, scrims and disabled content carry no contrast guarantee. Give controls and states a visible cue that does.

## Type

Use the [bundled faces](../fonts/README.md#layout): Inter for UI (semibold for search matches), Literata for display and reading at default optical size and JetBrains Mono for mono. Never use synthetic faces. Use tabular figures for changing or aligned numbers. Use Material Symbols Outlined at weight 400, grade 0, filled for selection. Mirror directional icons in right-to-left layouts.

| Slots | Use |
| --- | --- |
| `displayLarge`, `displayMedium`, `displaySmall` | Display sizes |
| `headlineLarge`, `headlineMedium`, `headlineSmall` | Page or detail name down to dialog title |
| `titleLarge`, `titleMedium`, `titleSmall` | Sections and empty states, rows and M buttons, compact titles |
| `bodyLarge`, `bodyMedium`, `bodySmall` | Inputs, hints, small copy |
| `labelLarge`, `labelMedium`, `labelSmall` | Buttons, groups and fields, times and shortcuts |
| `message`, `messageDetail`, `reading`, `code` | Reading styles and mono blocks; inline mono inherits size and line height |

Use touch sizes on compact and medium layouts, dense sizes on wide workbenches. Scale type in rem at a 16px root or sp. Treat heights as minima, wrap explanations and let controls grow at 200%.

## Spacing

Use CSS px at default zoom or Compose dp. Choose gaps from `space` and thin dividers from `hairline`. Match the gutter to the layout (`gutter.touch`, `gutter.detail`, `gutter.list-header`) and the icon to its context (`icon.default`, `icon.small`, `icon.inline`). Give a control the height of its [size](catalogue.md#control-sizes), the same on every screen. Only its tap area changes with the screen: keep it at least `target.touch` or `target.dense` across in both directions, even where the control is smaller.

## Radius

Use `radius.none` for sharp corners, `radius.tag` for tags, `radius.brand` for inputs and `radius.brand-lg` for panels, modals and bubbles. Use `radius.pill` for fully rounded ends. Choose [button corners](catalogue.md#button) by size and shape.

## Shadow

Use `soft` for resting surfaces and `elev` for overlays; interactive surfaces signal state with fills, never a lift shadow. Show focus as an opaque `accent` outline `focus.width` wide, `focus.offset` outside the clip. A [field](catalogue.md#field-input-select) draws it as an inner edge instead, in `danger` when in error. Never use tonal elevation. Where native rendering lacks blur control, use `elevation.soft` for resting surfaces, `elevation.elev-popup` for popups and `elevation.elev` for other overlays. Use `shadow-ink` for spot and ambient shadows where supported, platform grey otherwise.

## Motion

Use Material 3 Expressive springs for transitions. The [catalogue](catalogue.md#shared-states) assigns a spring to each animated property. Spatial springs move, resize or reshape an element and may overshoot. Effects springs change colour or opacity without overshoot. The one exception for size is the [progress bar](catalogue.md#progressbar): it resizes with `motion.effects.default`, since an overshoot would show a value that was never reached.

| Choose by the extent of the change | Position, size or shape | Colour or opacity |
| --- | --- | --- |
| Fast: feedback within a control, such as a button press | `motion.spatial.fast` | `motion.effects.fast` |
| Default: a component moving in its layout, such as a row or dialog | `motion.spatial.default` | `motion.effects.default` |
| Slow: a large change of context, such as a full-page transition | `motion.spatial.slow` | `motion.effects.slow` |

Start related changes together. Preserve scroll position and focus. Follow a drag directly. On release or interruption, retarget from the current value and carry over the current velocity. For effects springs, reset that velocity to zero if it would cause overshoot. In CSS use the generated spring samples with their matching settle durations.

With reduced motion or system scale zero, jump to the end state, stop repeats and keep running indicators steady. Never use decorative loops.

Use durations to schedule state changes. Start the cursor visible and toggle it every `motion.cursor-half-period`. For delays and timeouts see [Skeleton](catalogue.md#skeleton-listskeleton-emptystate), [CopyButton](catalogue.md#copybutton-codeblock) and [Snackbar](catalogue.md#snackbar).
