# Elizabeth Design

Use the accent for the main action and the current location. Put work on raised surfaces, set names and reading in serif, and give each status a word. Prefer editing in place. Keep the list in sight when space allows.

Choose the app’s accent set separately from light or dark mode. Use the same token names in all four themes. Take values from the [pinned output](../README.md#pin-a-release-in-an-app), not a screenshot. See the [component catalogue](catalogue.md) for states and behaviour.

## Colour

### Accent sets

Regent keeps its dusty rose. Gloriana takes its purple from its icon.

| `accent` | Light | Dark |
| --- | --- | --- |
| Regent | `#A84D68` | `#E596AD` |
| Gloriana | `#5B4A9E` | `#BFB0FF` |

Use `accent` for fills, graphics and focus, `accent-hover` for hover and press on filled controls, and `accent-fg` for content on either fill. Use `accent-text` for words on neutral surfaces or `accent-soft`. Keep soft fills opaque so nesting cannot change contrast. Edge them with `accent-ring`, never the focus indicator. Reserve `accent-chip` for an icon on an accent button: the icon can meet graphical contrast where text would fail. On `inverse`, use `inverse-fg` for content and `inverse-accent` for actions and their focus outlines.

### Neutrals

Regent’s warm stone is the source ramp. Generate every other app’s neutrals from it so a cooler accent sits on cooler beige without losing the lightness hierarchy or needing a hand-picked palette.

1. In each mode, compute `warmth = cos(hue − 75°)` for Regent’s and the app’s `accent`, using OKLCH hue in degrees. The stone leans towards beige-yellow at 75°.
2. Compute `share = 1 − (warmth(Regent) − warmth(app)) / 2`. Gloriana retains about 43% of the source chroma in light mode and 47% in dark. A warmer accent than rose can take the share above 1.
3. Keep each source neutral’s OKLCH lightness and hue. Multiply chroma by the share, except below 0.0005 where the source passes through unchanged. Convert back to sRGB and round to 8-bit channels. Check contrast again after rounding.

| Role | Neutrals |
| --- | --- |
| Canvas, rail, list | `bg`, `bg-alt`, `pane` |
| Raised, hover or track, press | `surface`, `surface-2`, `surface-3` |
| Names and values, secondary lines, hints | `text`, `text-muted`, `text-subtle` |
| On muted or subtle fills | `on-neutral` |
| Field edges, panels, inner dividers | `border-strong`, `border`, `border-subtle` |
| Feedback, backdrop, off state, shadows | `inverse`, `inverse-fg`, `scrim` (40% light, 60% dark), `paused`, `shadow-ink` |

Container aliases `lowest`, `low`, `middle`, `high`, `highest`, `dim`, `bright` map in that order to `surface`, `pane`, `bg-alt`, `surface-2`, `surface-3`, `surface-3`, `surface` in light mode and `bg-alt`, `pane`, `surface`, `surface-2`, `surface-3`, `bg-alt`, `surface-3` in dark mode.

Keep `fixed`, `fixed-dim`, `on-fixed` and `on-fixed-variant` unchanged across modes. Primary uses the app’s fixed accent colours. Secondary and tertiary use its light `surface-3`, `border-strong`, `text` and `text-muted` respectively.

### Status and contrast

Use `success`, `warning`, `info` and `paused` only as decorative fills. Use `success-text`, `warning-text`, `info-text` and `paused-text` for meaningful symbols and words, and `success-soft`, `warning-soft`, `info-soft` and `paused-soft` for the halo behind a status mark. Use `danger-text` for errors, `danger-soft` and `danger-border` for failure panels, `on-danger` on `danger`, and `on-danger-container` on `danger-container` for tonal destructive actions. Use `on-accent-container` on `accent-container` for tonal actions. For picture labels use `on-avatar` over `picture-shade` at 55–72%.

Check every new pair in all four themes, including intermediate states. Require 4.5:1 for text and 3:1 for controls, graphics and focus before rounding ratios. For chip icons, composite the chip over the actual button fill in sRGB and round channels to 8 bits before computing luminance. Apply alpha to the named colour, not the whole control. Decorative borders, shadows, halos, scrims and disabled content carry no contrast guarantee. Give controls and states a visible cue that does.

## Type

Bundle static faces with their SIL OFL licences. Use Inter for UI (400, 500, 600 for search matches), Literata for display and reading (400 and 700, upright and italic at default optical size) and JetBrains Mono for mono (400). Never use synthetic faces. Use tabular figures for changing or aligned numbers. Use Material Symbols Outlined at weight 400, grade 0, filled for selection. Mirror directional icons in right-to-left layouts.

| Slots | Use |
| --- | --- |
| `displayLarge`, `displayMedium`, `displaySmall` | Display sizes |
| `headlineLarge`, `headlineMedium`, `headlineSmall` | Page or detail name down to dialog title |
| `titleLarge`, `titleMedium`, `titleSmall` | Sections and empty states, rows, compact titles |
| `bodyLarge`, `bodyMedium`, `bodySmall` | Inputs, hints, small copy |
| `labelLarge`, `labelMedium`, `labelSmall` | Buttons, groups and fields, times and shortcuts |
| `message`, `messageDetail`, `reading`, `code` | Reading styles and mono blocks; inline mono inherits size and line height |

Use touch sizes on compact and medium layouts, dense sizes on wide workbenches. Scale type in rem at a 16px root or sp. Treat heights as minima, wrap explanations and let controls grow at 200%.

## Spacing

Dimensions use CSS px at default zoom or Compose dp. `space-N` measures N units: 0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24 or 32. Hairlines measure 1. Use gutters of 16 for touch, 20 for detail and 12 for list headers. Icons measure 24, small 20, inline 16. Centre visuals in distinct targets of at least 48 for touch or 32 for dense controls.

## Radius

Use `none` (0), `tag` (4), `brand` (10) for inputs, rows and buttons, `brand-lg` (16) for panels, modals and bubbles, and `pill` (half the shorter edge). Square buttons rest at `medium` (12) and press to `small` (8). Give a segmented track `medium` corners, inset its segments by 4 and subtract that inset for the inner radius, which lands on `small`.

## Shadow

Use `soft` for resting surfaces and `elev` for overlays; interactive surfaces signal state with neutral fills, never a lift shadow. Reserve `warm` for raised primary actions. Use `focus` for an opaque 2-unit accent outline with a 2-unit offset outside the clip. Never use tonal elevation. Where native rendering lacks blur control, use elevation 1 for `soft` and 12 for `elev` (6 for popups). Use `shadow-ink` for spot and ambient shadows where supported, platform grey otherwise.

## Motion

All motion uses one of the six Material 3 Expressive springs. The [catalogue](catalogue.md#shared-states) assigns a spring to each animated property. Spatial springs move, resize or reshape an element and may overshoot. Effects springs change colour or opacity without overshoot.

| Choose by the extent of the change | Position, size or shape | Colour or opacity |
| --- | --- | --- |
| Fast: feedback within a control, such as a button press | `motion.spatial.fast` | `motion.effects.fast` |
| Default: a component moving in its layout, such as a row or dialog | `motion.spatial.default` | `motion.effects.default` |
| Slow: a large change of context, such as a full-page transition | `motion.spatial.slow` | `motion.effects.slow` |

Start related changes together. Preserve scroll position and focus. Follow a drag directly. On release or interruption, retarget from the current value and carry over the current velocity. For effects springs, reset that velocity to zero if it would cause overshoot. In CSS use the generated spring samples with their matching settle durations.

With reduced motion or system scale zero, jump to the end state, stop repeats and keep running indicators steady. Never use decorative loops.

Three plain durations govern when a state changes: wait 300 ms before showing skeletons, hold copy feedback for 1200 ms and switch the cursor on or off every 500 ms, starting on. They do not set spring speeds.
