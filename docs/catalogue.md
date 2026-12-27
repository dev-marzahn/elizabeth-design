# Component catalogue

Build each component in the app’s own kit. Use the same component for the same task. See [design tokens](design.md) for colours, dimensions, type and motion.

## Shared states

Apply these rules to every interactive variant, including actions inside a static component. Each entry below adds to these defaults. Static content has no press, keyboard focus, disabled state or animation of its own unless specified.

- Give each control an accessible name. Centre it in a [tap area](#control-sizes) of its own. Mirror start and end in right-to-left layouts.
- Lay a state layer in the content colour over the control’s fill: `state-layer.hover` on hover, `state-layer.focus` on focus and `state-layer.pressed` on press. Press takes precedence. A selected or current control keeps its tint and takes the layer in its own content colour. On release or cancellation return to the current hover or rest state. Use `effects.fast` for the layer, selection colours and mark opacity. Filled controls use the colours below.
- Show keyboard focus with the [focus outline](design.md#shadow). Use `inverse-accent` on inverse surfaces. Keep focus visible through press and selection.
- Preserve selection through input. Expose selected semantics and show a filled icon, mark, underline or solid leading stroke in addition to tint. Keep labels legible throughout.
- Disable at `disabled-alpha` without shadow, interaction fills or events. Buttons, chips and AddButton split it: their container or edge turns `text` at `disabled-container-alpha` and their content `text` at `disabled-alpha`. For fields see [Field](#field-input-select). Rows and tracks fade whole. While busy, keep the action’s width, announce progress and reject repeats. Announce results without moving focus. Keep failed edits in place.
- Show the outline immediately on focus. Use `effects.fast` for focus fill changes, outline removal, disabled opacity and busy indicator appearance or removal.
- Spring names omit `motion.`. Use the same spring in both directions unless specified. Follow the [motion rules](design.md#motion) for related changes and reduced motion.

## Text that doesn’t fit

Keep text whole at normal and enlarged type. Only these may end in an ellipsis:

- The value or placeholder of a one-line Field or SearchInput, once the field is as wide as its container allows, because an input can’t wrap. The label and the hint or error below the field stay whole.
- The name and the excerpt of a [list row](#listgroup-listrow-listaddrow), one line each. The entry says when each is cut and when the status and time move to make room for the name.

Every other text wraps, or its part widens or grows in height. The value or message of a Select wraps, and the Select grows with it. Text in a part that scrolls sideways, such as a CodeBlock, may stay on one line.

## Actions and inputs

### Button

Place the label before the trailing action icon. Offer one filled commit per view. Use round ends unless the layout calls for square corners. Keep the tap area fixed as the corners tighten on press and spring back on release or cancellation with `spatial.fast`. See [Control sizes](#control-sizes) for the heights.

| Size | Round on press | Square at rest → pressed |
| --- | --- | --- |
| XS, S | `radius.medium` | `radius.medium` → `radius.small` |
| M | `radius.brand-lg` | `radius.brand-lg` → `radius.medium` |

| Variant | Rest |
| --- | --- |
| Filled | `accent` with `accent-fg`, a round `accent-chip` behind the icon |
| Tonal | `accent-container` with `on-accent-container` |
| Outlined | Transparent, `border-strong` edge, `text` |
| Text | Transparent, `text` |
| Inverse | `inverse` with `inverse-fg` |
| Danger | `danger` with `on-danger`, only to confirm destruction |
| Danger, tonal | `danger-container` with `on-danger-container`, for a reversible destructive step |

### IconButton, BackButton

Follow [Button](#button) for tones, heights and press shape, without a chip. Match uniform width to height. For narrow, subtract `space.4` at XS or `space.8` at S and M. For wide, add `space.8`, `space.12` or `space.16` at XS, S or M respectively. Keep the full tap area at every width. Supply a label and tooltip.

A toggle fills its icon when on and never gains an outline:

| Tone | Off | On |
| --- | --- | --- |
| Text | `text` | `accent-text` |
| Filled | `surface-2` with `text` | `accent` with `accent-fg`, square corners |
| Tonal | `surface-2` with `text` | `accent-container` with `on-accent-container`, square corners |
| Outlined | `border-strong` edge, `text` | `inverse` with `inverse-fg`, no edge, square corners |

BackButton has one text-tone target with the arrow before the optional destination.

### AddButton

Use AddButton to create the first or next item of a collection, such as an empty list or the end of a library. It fills its container's width at the [Button heights](#control-sizes). Draw a transparent fill with a dashed `border-strong` edge, `radius.brand` corners (`brand-lg` at M), a leading plus and a `text` verb in the Button label type. Hover, focus and press take the shared state layer.

### Switch, Checkbox, Radio

Make the labelled row one target or label the standalone control. Only the control reacts to hover, focus and press: a round, `target`-sized state layer behind the mark or switch thumb, in `text` when off and the mark colour when on, and the focus ring around the mark or track. The row takes no fill and no ring. Off, draw the checkbox and radio outline in `text-muted` and the switch outline and thumb in `text-subtle`, on `surface-2`. On, use `accent` with an `accent-fg` mark or thumb. On selection move the thumb or scale the mark with `spatial.fast`. Use `effects.fast` for colour and mark opacity.

| Control | Size | Detail |
| --- | --- | --- |
| Switch | `switch.width` × `switch.height` | Use `switch.thumb-off` or `switch.thumb-on`. With icons, use `switch.thumb-on` for both states and a `space.12` close or check glyph. Enlarge to `switch.thumb-pressed` on press. |
| Checkbox | `choice.size` square, `radius.tag` | Check when on, dash when mixed. Invalid swaps `accent` for `danger` and the off outline for `danger-text` |
| Radio | `choice.radio` circle | A `choice.dot` accent dot inside the accent ring when on. Allow one per group |

Disabled keeps the label at `disabled-alpha` and greys the mark instead of fading the accent: outlines and marks take `text` at `disabled-alpha`, a checked mark's content takes `surface`, and a switch track takes `text` at `disabled-container-alpha` with a `surface` thumb when on.

### Field, Input, Select

Follow the Material 3 filled text field for single-line, multiline, masked, read-only or picker content, with the brand radius in place of the underline. Inset the content `space.12` at the sides, `space.16` in M. The label sits inside, only [in M](#control-sizes): it rests in the middle while the field is empty and rises to body-small above the value when the field has a value or focus. With a label inside, a placeholder shows only under focus. An optional hint sits below the field in `text-subtle`, and an error replaces it in the same slot in `danger-text`. Select follows the field: it shows its value and dropdown arrow, opens and closes with Popover motion, and disables picking while loading or empty, when a message such as “Loading options” takes the place of the value. Its options take the Button state layer, and the chosen option keeps `accent-soft`.

Fill every kind with `container-high`, like the track of [Segmented](#segmented-filterchip):

| State | Fill | Edge | Content |
| --- | --- | --- | --- |
| Rest | `container-high` | None, or `border-strong` on `bg-alt` | Value and icons `text`, unit `text-muted`. Label, placeholder and a Select’s message `text-subtle` |
| Under the pointer | `container-high` under a `text` layer at `state-layer.hover` | As at rest | As at rest, but the label, placeholder and a Select’s message turn `text-muted` to stay legible on the layer |
| Focused, or a Select that is open | `surface` without a layer | `accent`, `focus.width` wide, inside the field, with no outer ring | As at rest, but the label turns `accent-text` |
| Error | `danger-container`, under the pointer with an `on-danger-container` layer at `state-layer.hover` | None | Value, placeholder, unit, arrow and a Select’s message `on-danger-container`. Label and error icon `danger-text` |
| Error, focused | `surface` without a layer | `danger`, `focus.width` wide, inside the field | As focused, but the label and error icon are `danger-text` |
| Disabled | `container-high` without a layer | None, or `text` at `disabled-container-alpha` on `bg-alt` | `text` at `disabled-alpha`. The hint below fades to `disabled-alpha` too |

Draw an action inside the field, such as Clear, Show or Copy, in `text` with its own `text` state layer in every state but disabled, error included. Show the edge of focus at once. Use `effects.fast` for its removal, the other colour changes and error fades, `spatial.fast` for the label move and the extra error height.

The fill marks how far a field reaches, and its content shows that it is a field. So never leave a field blank: without a label inside, give it an icon or a placeholder that shows whenever the field is empty, focused or not. Choose the background by this table:

| Background | Where | Field |
| --- | --- | --- |
| `bg`, `pane`, `surface` | Page, list pane, Panel, Dialog, Sheet, standing panel, Popover | No edge until it has focus |
| `bg-alt` | End drawer, Rail | The fill barely shows on it in light mode. At rest and under the pointer, draw a `hairline` `border-strong` edge inside the field, in both modes. It adds nothing to the field’s size. In focus, in error and when disabled, take the edge from the state table above |
| `container-high`, `surface-2`, `surface-3`, or a tint such as `accent-soft` or `danger-soft` | A tinted group | Never. The background matches the fill or comes close to it. Drop the group’s fill and frame it with a `hairline` `border` edge, so its fields stand on the background behind it |

Of the `container` tokens use only `container-low`, an alias of `pane`, as a background for fields. The others match the fill, come close to it or stand for different backgrounds in light and dark.

### Slider

Show the label, minimum, maximum and editable actual value with units. Keep out-of-range values readable until edited. Follow the Material 3 Expressive slider: an `accent` bar handle `slider.handle-width` wide and `slider.handle` tall, held `slider.handle-gap` clear of the track on each side. The `slider.groove` track has rounded ends, an `accent` active part and an `accent-container` inactive part that ends in an `accent` `slider.stop` dot. Hover changes nothing. Pressing narrows the handle to `slider.handle-pressed-width` and shows the value in an `inverse` bubble above it. The focus ring sits on the handle. Disabled draws the active part, handle and stop in `text` at `disabled-alpha` and the inactive part in `text` at `disabled-container-alpha`. For unset values, say so and draw the whole track in the inactive colour without a handle; focus then rings the track. The amount is an S field without a label inside. While a value is set, an XS text IconButton with a close icon sits before the amount, `space.12` away on touch and `space.8` on dense layouts, and clears it, returning focus to the slider. An unset amount shows a dash placeholder; the note below says "Not set". Delete or Backspace on the focused slider also clears it, as does emptying the amount. Track the input directly during a drag. For discrete changes move the handle and track ends together with `spatial.fast`, bounded by the range.

### SearchInput, Kbd

Follow the Material 3 search bar: a `pill`-shaped Input without a label, with a `text` search icon and a pluralised scope hint as the placeholder. It takes the fill, edge, content colours and backgrounds of the [Field](#field-input-select) in every state but error, which it doesn’t have: show a failed search in the results. Inset the search icon `space.16` from the start, `space.12` in XS, and the shortcut hint `space.4` from the end in XS, `space.8` in S and `space.16` in M. At enlarged type move the shortcut hint farther in where its corners would leave the round end. Fade Clear in for nonempty input and out when empty with `effects.fast`. Use IconButton feedback. Escape clears first, then blurs. A shown shortcut works: pressing it outside a text field focuses the search, and the field names it in `aria-keyshortcuts`. The shortcut hint fades out while the field has focus.

Set Kbd as a static mono shortcut hint in `text-muted`, each key at least as wide as it is tall. Modifier symbols use the UI font and carry their spoken name (Command, Control, Option, Shift). Fill each key by where it stands:

| Where | Fill |
| --- | --- |
| In a SearchInput | `container-bright`, like the active tab of Segmented. The field’s hover layer covers the key too. When the search is disabled, the whole key fades to `disabled-alpha`, fill included |
| On `bg`, `pane` or `surface` | `bg-alt` |
| On `bg-alt` | `container-bright` |

### Segmented, FilterChip

Segmented has one active tab in `container-bright`, flat on a `container-high` track with `medium` corners. In S and M inset the tabs by `segment.inset` and give them `segment.radius` corners. In XS inset them by `space.2` with `radius.brand` corners, so the label clears the notch. Use `text` for the active label and `text-muted` elsewhere, and mark the active tab with a short `accent` notch under its label. Hover, focus and press lay the label colour over the track or the tab as state layers. Pressing a tab tightens its corners to `tag` with `spatial.fast`. Slide and resize the active tab with `spatial.fast`, stretch the notch while it travels, and scroll the active tab into view with `spatial.default`.

Use FilterChip as an independent toggle or picker trigger. It has one size, `control.xs` high on every screen. Stand wrapped lines of chips `space.16` apart on touch and `space.8` on dense layouts. Outline when off. When on, use `accent-soft` without an outline, a filled icon and `accent-text`. Hover, focus and press lay the content colour over either fill as state layers, so an on chip keeps its fill. A picker chip turns its arrow half a turn with `spatial.fast` while its menu is open. Use `effects.fast` for interaction and selection colours on both controls and for the chip icon fade. Follow the picker’s own motion on open and close.

### Control sizes

Use S unless the layout calls for another size. Controls of the same size are equally high, so they line up in a row:

| Size | Height | Button, IconButton, AddButton | Field, Select, SearchInput | Segmented |
| --- | --- | --- | --- | --- |
| XS | `control.xs`, 32 | `labelLarge`, `icon.small` | `bodyLarge`, `icon.small` | `labelLarge` |
| S, the default | `control.s`, 40 | `labelLarge`, `icon.small`, or `icon.default` in an IconButton | `bodyLarge`, `icon.small` | `labelLarge` |
| M | `control.m`, 56 | `titleMedium`, `icon.default` | `bodyLarge`, `icon.default` | `titleMedium` |

In the chip of a filled Button use `icon.inline`, or `icon.small` in M. The height of Segmented is its track’s. An action inside a Field or SearchInput, such as Clear, is an XS IconButton in every size, as far from the end as from the top.

These heights are minimums: at enlarged type a control grows with its text. Keep a Select whose value fits on one line as high as the Field beside it at every type size.

**A control’s height doesn’t change with the screen. Its tap area does:** at least `target.touch` on touch and `target.dense` on dense layouts, in both directions. Where a control is smaller, its tap area reaches past it by the same amount on opposite sides. A press there acts as a press on the control, but the state layer and focus outline keep to the control.

- Never let the tap areas of neighbours overlap. When controls are stacked on touch, leave at least `space.8` between two S controls, `space.12` between S and XS, `space.16` between two XS controls, and `space.4` between an S control and a list row. Side by side, keep the same distances between controls that are both narrower than `target.touch`, such as two IconButtons. A control at least that wide has no reach at its sides.
- Tabs reach up and down only, since they touch at the sides. Make each at least `target.touch` wide on touch and `target.dense` wide on dense layouts.
- Leave room for the reach in a container that scrolls or clips.
- An action inside a Field, SearchInput or row lies on top of that control’s tap area, and its own wins there.

These parts are exceptions:

| Part | Size | Reason |
| --- | --- | --- |
| Field or Select with its label inside | M only. Centre the label and value as one block. At enlarged type the room above and below them shrinks to 0 before the control grows | The label and value are two lines, which fill S with no room around them. In a row of S controls name the field beside or above it instead |
| Multiline Field | At least three lines with `space.12` above and below: 96 on touch, 78 on dense layouts. With its label inside, 104 and 92 | It grows with its text |
| Text in a Field, Select or SearchInput | `bodyLarge` in every size: 16 on touch, 13 on dense layouts | iPhones zoom in on a web field whose text is smaller than 16 |
| Menu and option rows, links in an expanded Rail or a Drawer, and Switch, Checkbox and Radio rows | `target.touch` or `target.dense` high | They stand too close together for a tap area larger than the row |
| Slider | `target.touch` or `target.dense` high. The [handle and track](#slider) have a touch and a dense size too | On touch the handle must show around a finger |

## Content and feedback

### Panel, SectionTitle, Eyebrow

Use `surface`, `border` and `soft` shadow. Never nest panels. Give an interactive panel the shared state layer, keep its shadow `soft`, and put its chevron at the far edge. Give an expandable panel an inset header, `control.s` high, with concentric `small` corners that takes the layer the same way. On touch keep `space.4` clear above and below the header for its [tap area](#control-sizes). Expand and collapse panels with `spatial.default` and fade content with `effects.default`. Set a free SectionTitle in `titleLarge` with an optional icon. Keep Eyebrow a subdued `labelMedium` below heading prominence.

### SettingsSection, SettingRow, SettingRowSkeleton

Place the heading above a divided panel or grouped list, its text and chevron aligned with the rows’ text and trailing controls. Pair the row title and wrapping explanation with a trailing control, stacking it below if space runs out. Make each row at least as high as a [list row](#listgroup-listrow-listaddrow), with `space.12` above and below its text. A chevron opens, a dropdown opens the Select menu from anywhere on the row, and a switch toggles. Row state layers take the `medium` corner, concentric with the panel. Use `effects.fast` for row feedback and the trailing control’s own springs for its action. Expand or collapse the section with `spatial.default` and fade rows with `effects.default`. Match the text and control footprint in SettingRowSkeleton and follow Skeleton timing and `effects.fast` fade.

### Tag, Note

Use Tag for a compact fact on `surface-2`, with optional mono text or a named status `-text` tone. Pair a Note icon with a sentence in neutral, success, warning, info or danger tone. Use `effects.fast` for tone changes and `effects.default` to show or dismiss a Note. Offer a retry Button where useful. For danger use `danger-soft` and `danger-border`; place the action outside the tint if needed for contrast.

### StatusDot, StatusLabel, RunningLine

Pair each dot with words. Map working to success, degraded to warning, failure to danger, paused to paused, ready to info and pending to the accent. Draw each mark as a solid dot of diameter `space.8` in the matching `-text` colour on a halo of diameter `space.14` in the matching `-soft` colour, and set the label in the same `-text` colour. Draw unconfigured as a hollow `text-subtle` ring without a halo. RunningLine uses the pending mark and an `accent-text` verb. Change status colours and fade marks with `effects.fast`. No decorative pulse.

### StatGrid, InlineStat, LiveNumber

Pair values with labels in a grid or inline. Use tabular figures and a dash for missing values, reserving zero for measured zero. In either layout count LiveNumber to a changed value with `effects.default` so the count never overshoots. Announce the final value once.

### ProgressBar

Use ProgressBar for work or a limit whose total is known. When the length of the work is unknown, use [RunningLine](#statusdot-statuslabel-runningline) instead. The bar is static content, never focusable, and fills the width of its container.

| Part | Draw |
| --- | --- |
| Fill and track | `progress.thickness.touch` or `progress.thickness.dense` thick, with `radius.pill` on both ends of each, the ends at the gap included. The track is `surface-3` in every tone |
| Gap | `space.4` between fill and track, showing what lies behind the bar |
| Stop dot | A round `progress.stop` dot in the fill’s colour, its centre half the thickness from the end of the track |
| Label | Above the bar at the start, in `labelMedium` and `text`. It wraps |
| Value | At the end of the label’s line in `labelMedium` with tabular figures, at least `space.12` from the label. When both don’t fit, it moves to its own line under the label, at the start |

Part the words from the bar by `space.6`.

Work keeps the accent throughout, even when full or failed. On failure keep the last value and add a danger [Note](#tag-note) `space.12` below the bar. A limit takes one of the other tones. The app sets where each starts, but past the limit is always danger. Never show these tones without a word after the value, as in “82% · Near the limit”. An app may use a more exact word, such as Blocked.

| Tone | Fill and stop dot | Value and word | Word |
| --- | --- | --- | --- |
| Accent | `accent` | `text-muted` | None |
| Success | `success-text` | `success-text` | On track |
| Warning | `warning-text` | `warning-text` | Near the limit |
| Danger | `danger-text` | `danger-text` | Over the limit, or Limit reached at exactly 100% |

The fill covers the value’s share of the full width from the start edge, and the track takes the rest after the gap. An app may show amounts instead of the percentage, such as “€41 of €50”.

| State | Bar | Value text |
| --- | --- | --- |
| Zero | The track alone, full width, with its stop dot | 0% |
| Above zero, below the total | At its shortest the fill is a round dot, as long as it is thick. It always leaves the gap and a track at least as long as it is thick, with the stop dot, so only a full bar looks full | The percentage rounded down, or Under 1% |
| Full | The fill alone, full width, without a stop dot | 100% |
| Past the limit | As full, in danger | The real percentage rounded up, so just past the limit reads 101% |
| Past a limit of zero | As full, in danger | The amounts, such as “€5 of €0”, since no percentage exists |
| Missing, work with a total of zero, or a limit of zero with nothing used | The track alone, full width, without a stop dot | A `text-muted` dash without a word |

Show the bar at its first value without growing it from zero. When the value changes, resize the fill with `effects.default`, the spring LiveNumber counts with. This is the [exception to spatial springs for size](design.md#motion). Change the colour of the fill, stop dot and words with `effects.fast`, and fade the stop dot with it on a move to or from full or missing.

Spring only the fill’s width, from its current width to the new one, and draw the rest from it in every frame:

- Keep the gap as wide as the fill until it reaches `space.4`. It opens as the fill leaves zero and closes as the fill returns.
- Start the track after the gap and end it at the bar’s end. Towards full the track runs out first, then the fill covers the last `space.4`. Leaving full runs in reverse.
- Clip the fill and the track to the bar’s `radius.pill` outline. While one is shorter than the thickness, slide it past the bar’s end as a round dot, never squashed. Move the stop dot with the track’s end and clip it with the track, so it shows only where the track is. The minimum lengths above apply only where a move ends.
- Move to and from missing as to and from zero. A first value grows in its own tone and a lost value shrinks in its last one. Swap the dash and the value text at once, without counting.

Give the bar the progress bar role, named by its label, with a range from 0 to 100 and the current value held within it. When the bar shows amounts, the current value is the percentage they make, 82 for “€41 of €50”. Past a limit of zero, where no percentage exists, it is 100. Set its value text to the value and the word, so it reads “Monthly budget, 124%, Over the limit”, and hide the visible words from screen readers. For a missing value drop the role, since a progress bar without a value reads as busy, and read “Monthly budget, Not available”. Keep value changes silent. Announce finished work (“Import complete”) and each move to a worse tone (“Monthly budget, Near the limit”) once, politely, without moving focus.

### Avatar, ImageTile, ProviderLogo

Make circular row pictures and ProviderLogo 40 on every screen: `avatar.touch` and `avatar.dense` have the same value. Use a rounded `image-tile` in detail. Give a picture you can press `space.4` around it and fill that whole area with the state layer, so it shows as a ring. For missing or failed images show a stable initial or icon in `on-accent-container` on `accent-container`. Lists and detail headers use the same Avatar. Put picture labels over `picture-shade`. Use `effects.fast` for image replacement fades, interaction colours and selection outline opacity. Give selected images a solid `accent` outline with a contrasting inner line. Move and resize a small shared picture with `spatial.fast`.

### Skeleton, ListSkeleton, EmptyState

Wait `motion.skeleton-delay` before showing static placeholders matching the content footprint. In ListSkeleton give each row the height, padding and picture size of the [list row](#listgroup-listrow-listaddrow) it stands for, and a placeholder for each part that every row of its list has. Move the status and time placeholders below the text, as in the row, when they would leave the name less than the least room. Fade placeholders in and out with `effects.fast` without moving content on first load. Only a list row with a part that not every row has, or with a name longer than its room, may grow when the content arrives. For empty content show an icon, heading, next step and an AddButton. Lay filtered empty results out the same way: a filter icon, a heading, a muted line naming the filter and a tonal Clear filter. Inside a list, sheet or pane, show the line `Nothing matches “query”.` in place of the rows instead. Keep usable partial or offline content with a Note. On total failure replace placeholders with a tonal Retry carrying the retry icon; a Note offers the text Retry. Fade EmptyState in and out with `effects.default`. Actions use Button feedback.

### CopyButton, CodeBlock

Place Copy after a mono value as an XS text IconButton, keeping its full tap area. Use Button press shape (`spatial.fast`) and interaction colours (`effects.fast`). On success crossfade to a `success-text` check with `effects.fast`, hold for `motion.copy-feedback`, then crossfade back. Show a dismissible danger Note on failure. Give CodeBlock a horizontally scrollable body with a thin `border-strong` scrollbar and an optional language and copy header, its S copy button inset `space.4` from the edges. Use a panel on its own or a sunken body inside an existing panel.

## Lists and navigation

### ListGroup, ListRow, ListAddRow

Label groups, allow a danger tone and omit empty groups. Make each row at least 56 high on every screen, with `space.6` above and below its text: `list-row.touch` and `list-row.dense` have the same value. Include a leading [picture](#avatar-imagetile-providerlogo) of 40 and a name, an optional excerpt and StatusLabel, then a time or one independent text IconButton with a label and tooltip. For selection use `accent-soft`, an `accent-text` name, a `hairline` inner `accent-ring` and solid `accent` start mark. Use `effects.fast` for interaction and selection colours. Highlight a live change once with `effects.fast` and fade back with `effects.default` without hiding selection. Fade groups and rows in and out with `effects.default`. Use `spatial.default` for placement, expansion and collapse. ListAddRow is an M AddButton after the last group. Fade it out during search with `effects.default` and back in when the search clears.

When a row runs out of room, keep every part. They give way in this order:

| Order | Part | What it does | When |
| --- | --- | --- | --- |
| 1 | Excerpt | Ends in an ellipsis | As soon as it is longer than its room |
| 2 | Status and time | Move together to one line below the excerpt, or below the name in a row without an excerpt. The line begins at the name’s start edge, with the status first and `space.12` between the two. If they don’t fit on that line, the time wraps below the status | When, beside the name, they would leave it less room than its whole length or than the least room |
| 3 | Name | Ends in an ellipsis | When it is longer than its room with the status and time moved |

- **Room** is the width between the picture and whatever stands after the name, without the `space.12` gaps. The length of the excerpt never moves the status or time.
- **The least room** is 4.5 times the type size of `type.titleMedium` as shown: 72 at normal touch type, 144 at twice the size. It holds for shorter names too, whatever the window’s width or the language.
- **An action**, such as Remove, never moves. It stands at the row’s end in place of the time, and its width counts as taken. A status beside it moves by the same rule.
- **Height:** a row gets higher when its status and time move, by the one or two lines they take, less any room the minimum of 56 still had. Each row decides by its own room, so it can be higher than its neighbours.
- **Picture and action** stay centred on the name and excerpt, or on the name alone in a row without an excerpt. Start the moved line below the picture and action too. The selected row’s tint, ring and start mark cover the whole row.
- **Reading order** is name, excerpt, status, time, then the action, wherever the parts stand. Move the status and time without animation, and put them back beside the name once there is room.

### WorkbenchList, WorkbenchDetail

On wide layouts keep a `pane` of width `list-pane` beside the flexible canvas. Scroll the selection into view with `spatial.default`. On narrow layouts show list or detail; Back restores the list. Allow search, scope and a hint footer. Before selection show an overview or EmptyState. Scroll the detail header’s tile, name, metadata and actions with content. Use `effects.fast` for row feedback. Change the detail along a shared axis: the outgoing content fades with `effects.fast`, then the incoming content fades in with `effects.default`, both travelling a short distance with `spatial.default`. Beside the pane the axis is vertical and follows list order; for the narrow full-page change it is horizontal, forward to the detail and back to the list.

### TopBar, Rail, NavigationBar

Pair the title or breadcrumb with trailing actions. Use `bg-alt` for a Rail: expanded, labels sit beside the icons; collapsed, they sit beneath. Widen an expanded Rail until the longest word in its labels fits, and wrap a longer label. On narrow layouts use a bar or drawer as the app requires. Mark the current destination with a filled `accent-text` icon on `accent-soft` and a text label; in a collapsed Rail and a NavigationBar the `accent-soft` pill sits behind the icon and carries the hover, press and focus states. Use `effects.fast` for interaction and selection colours and `spatial.fast` for the selection indicator’s shape. Slide bars and rails in or out and expand or collapse them with `spatial.default`. Fade changing titles and labels out with `effects.fast`, then in with `effects.default`. Change the destination's content along the Workbench shared axis in destination order: vertical beside a Rail, horizontal above a NavigationBar.

## Overlays

### Popover, MenuItem, Tooltip

Anchor to the trigger. Prefer an edge that fits the viewport. Expand and collapse Popover from its anchor with `spatial.default` and fade it with `effects.default`. Menus and the Select menu are one surface: `surface` with a `border` edge, `elev` shadow, `brand-lg` corners and `space.4` inner padding. Rows take concentric `radius.medium` corners, `labelLarge` text and the Button state layer. Give menu rows a leading icon and verb, optional check or `danger-text`; a checked row keeps `accent-soft` with `accent-text` beside its check. Use `effects.fast` for interaction colours and check opacity. Arrows move focus, Enter picks, Escape dismisses and restores trigger focus. Show an inverse Tooltip on hover or focus without actions. Fade it in and out with `effects.fast`.

### Dialog, ConfirmDialog, Sheet, Drawer

Use a centred prompt, bottom sheet, end drawer or standing panel. Pad each with `space.24` and set its title in `headlineSmall`. Centre a bottom sheet with a `space.32` × `space.4` `text-subtle` handle. Use the [overlay width limits](../reference/sections/lists-overlays/section.css) for sheets and drawers. Dialogs, sheets and the standing panel sit on `surface`. An end drawer uses `bg-alt`, the standing-panel look, with `brand-lg` start corners; it and the standing panel close from a header IconButton labelled Close. Messages such as Note and Snackbar label theirs Dismiss. Dismissive actions are text Buttons. Raise overlays above a `scrim` with `elev` except scrim-only sheets. On open and close, scale dialogs and standing panels with `spatial.default` and fade them with `effects.default`. Fade all scrims with `effects.default`. Slide sheets and drawers from their edge with `spatial.default`, including expansion and collapse. Actions use Button feedback.

Keep the top part and the footer in place and scroll only the content between them. Fade the content out where it goes under either one:

- **Look:** draw a straight gradient from the surface’s own colour at the fixed part to the same colour at zero alpha: `bg-alt` on an end drawer, `surface` on the others. Make it `space.24` high and draw it across the surface’s full width, inside its border if it has one. Add no line or shadow.
- **Place:** lay the top fade over the content directly below the title, or below the toolbar or search field fixed under it. A toolbar keeps its own divider above the fade. Lay the bottom fade directly above the footer that holds the buttons. A surface without a footer has no bottom fade.
- **When:** show the top fade only while content is hidden above and the bottom fade only while content is hidden below. Update both when the content scrolls or either it or the surface changes size. Content that fits shows neither. Nothing changes size or place when a fade comes or goes.
- **Motion:** fade each one in and out with `effects.fast` at a constant height. If an overlay opens with content hidden, show the fade from the first frame and move it with the overlay.
- **Input and focus:** let presses, drags and the wheel through to the content, and hide the fades from screen readers. Draw the fixed parts and their focus outlines above the fades. Scroll a focused element until it and its focus outline are clear of both fades. The first and last elements need no extra scroll room: at the start or end of the content that edge has no fade. After a press, wait for the release before scrolling. If the element is taller than the clear space, show its start; in a multiline Field keep the line with the cursor clear.

Label by title. Trap focus in the top modal and restore it on close. Let Escape, Back or a scrim press dismiss only when safe. In ConfirmDialog focus Cancel first, use a primary or danger commit and lock dismissal during irreversible work.

### ChoiceSheet, ModelPicker

Compose a Sheet with its handle, title and a text Cancel, a SearchInput for long lists, ListGroup labels and the Select option rows as radios. Follow Sheet focus, slide (`spatial.default`) and scrim fade (`effects.default`). Keep the SearchInput fixed under the title and follow the [Sheet’s scrolled content](#dialog-confirmdialog-sheet-drawer), with the top fade directly below the search field, or below the title when there is none. The current choice keeps `accent-soft` with `accent-text` beside its check. Show loading, no results or a tonal Retry in place. Commit on pick; Cancel leaves the choice intact.

### Snackbar

Use `inverse` for a transient result. The optional action is a text Button in `inverse-accent` and the close is an `inverse-fg` IconButton; both take the Button state layer and the `inverse-accent` focus outline. Without an action, dismiss after `motion.snackbar-timeout`, holding the timer while the Snackbar is hovered or holds focus; with an action, keep it until it is used or dismissed. Slide the Snackbar in and out with `spatial.default` and fade it with `effects.default`. Announce once without taking focus. Keep the action reachable and provide another route to recovery.

## What stays in each app

The shared list and detail layout does not prescribe either app’s workbench workflow. Use components where the app needs them; sharing a component does not require adding a feature.

**Regent** owns its workbench’s status-first overview and ordering, overview row, many-kind radio grid, header stats, mobile drawer, ProviderLogo assets, live data subscriptions, key rotation, model grouping and multi-step selection. Its web utilities stay local: `useListKeyboard` handles arrows or j/k, slash search, Enter and Escape outside fields and modals; `useFlashOnChange` triggers the ListRow highlight on version change; `cn` composes classes.

**Gloriana** owns its crown, bottom destinations, medium rail, expanded workbench, per-destination stacks and predictive Back. Character grids, Folder paths, Tags editor, favourites, drag reorder, pronoun forms, Default mark, avatar gradients and full-screen preview stay local.

Gloriana builds its chat header, bubbles, quote and narration spans, composer, shortcut strip, Swipe controls, side panel and streaming cursor from shared primitives. Never animate individual words. User Themes override defaults globally, then per chat. Gloriana handles native rendering, keyboard insets, save/discard and offline behaviour.
