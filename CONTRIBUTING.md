# Contributing

## Setup

Install [Bun](https://bun.sh) at the version `packageManager` names in `package.json`, then:

```sh
bun install --frozen-lockfile
bun run check
```

## Layout

| Path | Holds |
| --- | --- |
| `tokens/shared.json` | Mode-independent tokens, including fonts, type, dimensions, opacity, motion and fixed colours |
| `tokens/light.json`, `tokens/dark.json` | Shared colours and shadows for each mode |
| `tokens/regent/`, `tokens/gloriana/` | Each app's accent set, one file per mode |
| `tokens/contrast.json` | The contrast pairs the check measures |
| `generator/` | Turns the tokens into each output |
| `dist/` | [Release outputs](README.md#what-a-release-holds) |
| `fonts/` | [Font files and update instructions](fonts/README.md#changing-a-font) |
| `scripts/` | The `generate`, `test` and `check` commands: running the tests, reading and validating tokens, contrast, comparing outputs, and the reference page's token guard |
| `test/` | The Bun tests, some on fixtures in `test/fixtures/` |
| `reference/` | The component reference page, a Vue app served by Vite+ |
| `reference/src/` | The page shell: layout, accent and mode switches, catalogue links, the entry frame, and its component tests |
| `reference/sections/` | One folder per catalogue section, holding its entries and their components |
| `reference/parts/` | Where a component or helper goes that more than one section, or the shell, uses: see [Shared parts](#shared-parts) |
| `reference/build/` | The page's stylesheet, built from the tokens in memory, and the Vue type-check |

Each app's theme is `shared.json`, its mode's file and its own accent file for that mode, merged. A token path may appear in only one of them.

## Add or change a token

1. Pick the file from the layout above. Put shared fixed colours in `shared.json` and other shared colours in both mode files. Put each accent colour in each app’s files for both modes. An app's file holds only the `accent` group of colours and shadows. Its group prefix belongs to the source, not the public names: `accent.accent` becomes `accent`, `accent.accent-chip` becomes `accent-chip`. Use source paths in aliases and public names in contrast pairs. All themes must have the same paths and types.
2. Give every token a `$type`. Start each path with an ASCII letter. Use nonempty words of ASCII letters and digits, with hyphens between words and dots between segments. For example, add this property alongside `text` in **both** `tokens/light.json` and `tokens/dark.json`, keeping the existing tokens:

   ```json
   {
     "supporting-text": { "$type": "color", "$value": "{text-muted}" }
   }
   ```

   To reuse another token's value, write its path in braces as the value: `"$value": "{radius.brand}"`. Both tokens must have the same `$type`. Shared aliases can only reference shared tokens. Mode aliases can reference shared tokens or tokens in the same mode file. Only accent files can reference accent colours.

   A neutral colour or shadow is written once, with Regent's value, and marked `"$extensions": { "elizabeth-design": { "neutral": true } }`. Every other app gets it [scaled to its accent](docs/design.md#neutrals); neutrals in `shared.json` use the light mode's share. Mark the original token in a shared or mode file, never an alias.
3. If the token is a text or control colour, add every background it appears on to `tokens/contrast.json`:

   ```json
   [
     { "foreground": "supporting-text", "background": "surface", "role": "text" }
   ]
   ```

   For a filled control, keep the text pair at rest and add a copy for each [interaction state](docs/catalogue.md#shared-states). Keep the same fill in `background`. Set `stateLayer` to the opacity token path: `state-layer.hover`, `state-layer.focus` or `state-layer.pressed`. For example, the focus pair is `{ "foreground": "accent-fg", "background": "accent", "stateLayer": "state-layer.focus", "role": "text" }`.

   Read `accent-fg on accent with state-layer.focus` as the contrast of the label against the fill after blending the label colour over it at focus opacity. For a text button, use the surface behind it as `background`.

   Without `stateLayerColor` the state layer has the foreground's colour. Where the component draws the layer in another colour than the text, set `stateLayerColor` to that colour's token path, beside `stateLayer`. For example, a field's label is `text-muted` under the pointer, on a layer of `text`: `{ "foreground": "text-muted", "background": "container-high", "stateLayer": "state-layer.hover", "stateLayerColor": "text", "role": "text" }`. Leave it out where both colours are the same.

   A translucent background needs `"over"`, the opaque token it lies on: `{ "foreground": "accent-fg", "background": "accent-chip", "over": "accent", "role": "control" }`. The one exception to a token path is `"over": "#ffffff"`: the fixed opaque white reference for the brightest possible picture, independent of the label colour. The check rounds only the inputs to emitted 8-bit sRGB channels with CSS decimal alpha or Kotlin byte alpha. It keeps fractional channels when blending layers and measuring luminance. Each role needs its [minimum ratio](docs/design.md#status-and-contrast) in every theme.
4. Run `bun run generate`, then `bun run check`, and commit the token files and `dist/` together.

### Supported types and values

| `$type` | `$value` |
| --- | --- |
| `color` | `{ "colorSpace": "srgb", "components": [r, g, b], "alpha": a }`, each from 0 to 1; `alpha` is optional, and an optional `"hex": "#rrggbb"` must match the components |
| `dimension` | `{ "value": 16, "unit": "px" }`; the unit is `px` or `rem` |
| `duration` | `{ "value": 200, "unit": "ms" }`; a nonnegative value in `ms` or `s` |
| `cubicBezier` | `[x1, y1, x2, y2]`, with `x1` and `x2` from 0 to 1 |
| `fontFamily` | `"Inter"` or `["Inter", "sans-serif"]` |
| `fontWeight` | A number from 1 to 1000 |
| `number` | A number, such as a spring's stiffness or damping |
| `shadow` | One layer as below or an array of layers. `inset` defaults to `false`. |

```json
{
  "color": { "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.2 },
  "offsetX": { "value": 0, "unit": "px" },
  "offsetY": { "value": 2, "unit": "px" },
  "blur": { "value": 4, "unit": "px" },
  "spread": { "value": 0, "unit": "px" },
  "inset": false
}
```

A token may also hold `$description` (string), `$extensions` (object) and `$deprecated` (boolean or string). A group may hold those but not `$type`. Any other type fails the check; supporting one means adding it to `scripts/values.ts` and to every generator.

## The component reference page

[Run the reference page](README.md#the-component-reference-page) to preview token edits on save without regenerating `dist/`. The accent and mode switches set `data-app` and `data-mode` on `<html>`.

Use the viewport width breakpoint in [viewport.ts](reference/src/viewport.ts) for navigation and consider the primary pointer for density:

- At or above the breakpoint, show the catalogue links in a side rail. Below it, use a drawer opened from the top bar.
- Set `data-density` on `<html>` to `dense` only at or above the breakpoint with a fine primary pointer, such as a mouse or trackpad. Use `touch` otherwise.

The accent and mode switches sit beside the page title while they fit, and below it when they don't or the drawer shows.

### Sections

Each section is a folder whose `index.ts` default export is a `Section`: a list of groups, each with a `title` and its `entries`. The groups are the catalogue's component sections, in this order:

| Folder | Groups |
| --- | --- |
| `reference/sections/actions-inputs/` | Actions and inputs |
| `reference/sections/content-feedback/` | Content and feedback |
| `reference/sections/lists-overlays/` | Lists and navigation, Overlays |

To add a component, add one entry to its group in the folder's `index.ts`, one per `###` heading in [the catalogue](docs/catalogue.md), and put its files in a folder inside the section, such as `reference/sections/actions-inputs/button/`. Put its component tests beside them or in the section's own test file, such as `reference/sections/actions-inputs/actions-inputs.test.ts`. Build it from the [shared parts](#shared-parts) wherever one fits. The catalogue links list the entries in the order the groups give them; when the address has no fragment, or one that matches no entry, the page shows the first.

### Shared parts

Put a component or helper that more than one section, or the shell, uses in `reference/parts/`. Put one that only one section's entries share in a `parts/` folder inside that section, such as `reference/sections/content-feedback/parts/NoteBox.vue`. An entry imports a part and never copies it. When a section needs a component another section built, move that component into `reference/parts/` and import it from both.

| File | What it gives |
| --- | --- |
| `Button.vue` | A text button: a `tone` and a `size` from `buttons.ts`, a `shape`, an optional trailing `icon`, `busy`, `disabled`, a `lead` slot before the label, and a `press` event |
| `IconButton.vue` | A button with only an icon: `icon` and `label` (its accessible name and tooltip), `tone`, `size`, `shape`, a `width` of `narrow`, `uniform` or `wide`, `on` for a toggle drawn filled, `disabled`, and a slot that replaces the icon |
| `BackButton.vue` | A text-tone Button showing a back icon and its `destination`, with "Back to" the destination as its accessible name, or a back IconButton without one |
| `AddButton.vue` | The full-width row with a dashed edge, a plus icon and its slot as the label, for adding an item to a list: a `size` from `buttons.ts`, `disabled`, and a `press` event |
| `Avatar.vue` | The avatar circle with an optional `initial`, or a picture in its slot. Its `shape` is `row`, the circle in a list row, or `tile`, the larger square image tile with rounded corners |
| `Choice.vue` | A switch, checkbox or radio with its label: a `kind`, a `value` of `off`, `on` or `mixed`, `label`, `name`, `icons` for the switch, `invalid`, `disabled`, and a `change` event with the new checked state. `flush` drops its own inline padding, for a choice that lines up with the content beside it |
| `SwitchMark.vue` | The switch's track and thumb, drawn from `on`, with optional `icons`, and with `standalone` its own state layer and focus ring for a row that does not react itself; the thumb grows while its `rp-control` is pressed and greys while it is disabled |
| `Icon.vue`, `icons.ts` | An icon by `name` at `default`, `small` or `inline` size. Add its paths to `iconPaths`, a variant to `filledPaths` for the `filled` prop and its name to `directionalIcons` if it should mirror in right-to-left layouts. Without a filled variant, `filled` keeps the original paths. |
| `ProgressArc.vue` | The open ring a busy control shows in place of its icon |
| `Segmented.vue` | A segmented control whose `v-model` is one of its `options`: a `caption` that names the group, shown above it, or next to it with the `beside` arrangement (`captionHidden` keeps it for screen readers only, where the options' labels already make the group plain), optional `labels`, a `size` from `sizes.ts`, an `arrangement` of `scroll`, `beside` or `fill`, and `lookOn`, the option that shows the `look` |
| `TextInput.vue` | A field box with its input: a `kind` of `single`, `search`, `multiline`, `masked` or `read-only`, and a `size` from `sizes.ts`; its class and style go on the box, every other attribute on the input |
| `SearchInput.vue`, `search.ts`, `Kbd.vue`, `keys.ts` | The search field with its scope hint ("Search 12 notes", or "Search notes" without a `count`), clear button, keyboard shortcut and a `size` from `sizes.ts`. While it is empty, its natural width fits the whole hint. `Kbd.vue` shows a shortcut's `keys`; `keys.ts` names modifier keys for screen readers and `aria-keyshortcuts`, and tells whether a key press matches a shortcut |
| `OptionMenu.vue`, `OptionRow.vue` | A menu that picks one of its `options`, opening against its `anchor`, below or above as `placementOf` decides: `id`, `anchor`, `align` (`start` or `end`, passed to `placementOf`), `v-model:open` and `v-model:chosen`, and a `settle` event when the menu closes itself, on a pick or Escape, which callers wire to `returnFocus` from `useMenuTrigger`. Closing it through `open`, as the trigger does, fires no `settle`. Arrow keys, Home and End move, Enter or Space picks, and Escape closes. `OptionRow.vue` is one row of it, a `label` with an optional `detail` and a check while selected, also used on its own as a `button` through `tag` |
| `menuTrigger.ts` | `useMenuTrigger`, for the control that opens an OptionMenu: the menu id, the trigger's `aria-haspopup`, `aria-expanded` and `aria-controls`, a toggle that returns focus to the trigger on close, the arrow keys that open it, and closing when focus leaves the `holder`. It takes whether there is anything to pick, and opens nothing while there isn't |
| `StatusLabel.vue`, `StatusDot.vue`, `statuses.ts` | A status's dot and word, for its one prop, `status` (a `Status` from `statuses.ts`). `statuses.ts` lists the statuses and the tone each takes; `StatusDot.vue` is the dot alone on its tonal halo, `hollow` for a status with no tone, and reads its colours from an `rp-tone-*` class around it |
| `Reveal.vue` | Opens and closes its slot from zero height, by `open`; `instant` skips the transition |
| `sizes.ts` | `ControlSize`, the sizes `xs`, `s` and `m` that every sized part takes, with `s` as the default, and `controlSizeRules`: the label type and icon size at each |
| `buttons.ts` | The button tones, sizes and shapes, `hasContainer` and `carriesChip` for each tone, and `sizeRules`: `controlSizeRules` with the icon sizes for a filled button's chip and an icon-only button |
| `states.ts` | The state names and their `is-` classes: `controlState` and `interactionStates` turn a state into the `look` and `disabled` a part takes, `interactionFlags` and `hasFlag` read its classes, `named` looks up a sample's variant or state, and `comparison` and `grid` build a size for an entry's `sizes`, taking the samples' width last |
| `placement.ts` | `placementOf` chooses above or below the anchor and aligns the menu to the preferred edge (`align`, default `start`) if it fits, or the opposite edge otherwise. If neither alignment fits, the menu can overflow. |
| `motion.ts` | Spring and token durations read from the page, `motionReduced`, and `jump` and `useShowAgain` to replay or skip a transition |
| `parts.css` | The global `rp-` classes, loaded once by the page, in the table below |

| Class | Use it for |
| --- | --- |
| `rp-control` | Anything that reacts to the pointer or keyboard. It draws the focus ring on `:focus-visible` or `is-focus`, and dims and stops reacting while disabled. Add `on-inverse` for a control on an inverse surface, so the ring stays visible |
| `rp-sized` | A control with a size: it sets `--control-visual` to the height of `s`, or of `xs` or `m` with that class beside it. The control sets its own height from the property |
| `rp-reach` | A control that can be smaller than its tap area: where its drawn width or height is below `--target`, the tap area reaches past it to that size, as in a live example. In a frozen sample it ends at the control, so it takes no room in the grid |
| `rp-bare` | A button or row that draws no border or background of its own |
| `rp-button` | The shape of Button and IconButton; use those parts rather than the class |
| `rp-state-layer` | An empty `span`, first inside an `rp-control`, that lays the content colour over the control on hover, focus and press. Use it for every hover, focus and pressed look. Add `nested` for a layer deeper inside the control, such as a checkbox's halo, that follows the control's state |
| `rp-edged` | A bordered control whose state layer covers the edge. The default disabled style shows a faint edge without fill. A selected disabled FilterChip hides the edge and uses the state layer as a faint fill. |
| `rp-self-drawn` | A control that draws its own focus ring and disabled look, such as Choice or a slider's rail: it drops the ring and dimming of `rp-control` |
| `rp-field-box`, `rp-bare-input` | A field's filled box, with its hover layer, focus edge and invalid colours from `aria-invalid`, and the borderless input inside it. Put `rp-sized` on the box for its height, but not `rp-reach`: the box extends its own tap area, in frozen samples too |
| `rp-menu`, `rp-menu-row` | A menu's surface, and one row in it, which shows as selected while `aria-selected` or `aria-checked` is true. OptionMenu and OptionRow draw both |
| `rp-tone-*` | The colours of a status tone: `success`, `warning`, `info`, `paused`, `danger` and `pending` set `--tone-soft` and `--tone-text`, `neutral` only `--tone-text`. StatusDot, StatusLabel, the status section's running line, tags, notes and progress bars read them |
| `rp-scroll-x` | Content that scrolls sideways by design, such as a CodeBlock's line |
| `rp-visually-hidden` | Text only a screen reader reads |
| `rp-jump` | Turns off every transition inside it; `jump` in `motion.ts` sets it |
| `rp-reveal` | Content that opens and closes from zero height: the `Transition` or `TransitionGroup` name and the class on each item, which `Reveal.vue` sets for one slot. Add `fast` for the fast springs |
| `rp-overlay`, `rp-fade`, `rp-fade-default` | `Transition` names: an overlay that grows in and fades, and a fade on the fast or the default spring |

A part with a `look` prop (`is-hover`, `is-focus` or `is-pressed`) and a `disabled` prop takes the state a sample freezes through them, so a sample turns its `state` into both with `controlState` or a table built from `interactionStates`. Only the parts declare `rp-` classes; a section uses them and names its own classes without the prefix.

### The entry frame

An entry (`Entry` in `reference/src/entry.ts`) is what the frame needs to show one component:

| Field | What it is |
| --- | --- |
| `id` | The heading's id and the link target in the address (`#button`); unique across the page |
| `label` | The entry's link in the catalogue links, such as "Buttons" |
| `name` | The heading, such as "Button" |
| `rule` | The catalogue rule, in one or two sentences |
| `sample` | A component that draws one cell. It gets `size`, `variant` and `state` as string props and must show that state without being touched |
| `sizes` | One comparison grid per size: a `title`, its `variants` (rows), `states` (columns) and the samples' `width`. For the rest, hover, focus, pressed and disabled states, use `pressableStates` from `reference/parts/states.ts`. Set `width` to `"fixed"` to centre each sample at its own size or `"own"` to stretch it to fill its column subject to a minimum width |
| `live` | Optional: a working copy, with a `prompt` (its heading), an `instruction`, the `component` and `replayable` (`true` or `false`). With `replayable: true` the frame shows a Replay button, and the component must expose `replay()` (`defineExpose({ replay })`); without it, pressing Replay throws an error naming the entry. The optional `containsPanel: true` drops the frame's own panel for a component that draws one |

Grid cells are inert and switch off transitions and animations, so a sample never takes focus or clicks and holds its state still. In either layout a grid shows the full table while its samples and state names fit, then each variant's states two to a row, then one to a row. A state name stops fitting when it is wider than its column. A grid with one state skips the two-to-a-row step, so each variant's sample gets the full width. A sample stops fitting when it reaches past its cell or the grid's edge, when the component it draws reaches past the sample, or when it cuts off content: an element inside it whose horizontal overflow is not `visible`, such as an ellipsised name, holds content wider than itself. An element with `rp-scroll-x` or `rp-visually-hidden` (in the class table above), and everything inside it, never counts as cut off. A scroller without `rp-scroll-x` counts as cutting off its content. The grid picks its layout again when its size or content changes and when a web font finishes loading.

In a sample that is a line of several parts, set `flex-wrap: var(--line-wrap)` on the line. The parts then stay on one line in the full table and wrap where they need to in the other layouts, so the row label stands beside the parts only while they fit on one line.

Set `flex-wrap: var(--last-layout-wrap, wrap)` instead when the parts may wrap only once the grid has no other layout left, such as the status and time in a list row. They then stay on one line in the full table and with two states to a row, so the grid takes fewer columns before they move. With one state to a row they wrap where they need to. The fallback `wrap` applies in a live example, where neither property is set.

### Values on the page

Write every colour, size and motion as a token's custom property, named from its path in kebab case: `var(--space-16)`, `var(--accent)`, `var(--type-label-large-touch-size)`. On top of the tokens the page has:

- a duration and an easing for each spring: `var(--motion-spatial-fast-duration)` and `var(--motion-spatial-fast-easing)`, for `spatial` or `effects` and `fast`, `default` or `slow`;
- one alias for each token with a `dense` and a `touch` form, without that segment, which follows the page's density: `var(--target)`, `var(--type-label-large-size)`. The control heights have no alias, since `var(--control-s)` is the same at both densities. A frozen sample can keep one density with `data-density` on an element around it. Never set it in a live example, whose tap areas must follow the page;
- a class per type role that sets its family, weight, size, line height and tracking: `type-label-large`, `type-body-medium`.

The page removes the browser's block padding from every `button`, so a picker drawn as a button is as high as the field beside it while its value is on one line. Set the block padding a button needs in its own class.

A custom property the page declares itself, such as `--inset: var(--space-8)`, can be used anywhere on the page. In a section, query features such as `prefers-reduced-motion` rather than adding width breakpoints. Use the shell’s layout and density instead. The [token guard](#the-token-guard) checks specific literals, not every breakpoint.

The shell's own reduced-motion rule turns off every CSS transition and animation on the page. A section adds a reduced-motion rule only for motion the shell's rule does not cover, such as `scroll-behavior: smooth`. In a script, call `motionReduced()` from `reference/parts/motion.ts`.

## The check

`bun run check` runs the whole check on your machine. A pull request cannot merge into `main` until two GitHub Actions jobs pass:

| Job | Name on the pull request | Passes when |
| --- | --- | --- |
| `check` | `check / Run fastCheck` | The same steps as in `bun run check` pass, though some failed component tests [don't block](#flaky-component-tests) |
| `pr-size` | `pr-size / Count changed lines` | The pull request is within the [size limit](#the-size-limit) |

Pull requests merge through GitHub's merge queue. The queue first runs `check` on `main` with the pull request and any queued ahead of it merged in, and merges only if that passes. It skips the size count.

[check.yml](.github/workflows/check.yml) runs the `typecheck` and `test` scripts from `package.json`, then `scripts/check.ts`, which runs even when a script before it failed. To add a check that runs on pull requests too, put it in the `typecheck` script, `scripts/test.ts` or `scripts/check.ts`:

- Add a test command to `runs` in `scripts/test.ts`, not after it in the `test` script. The job runs `bun run test` with a `--reporter` argument, which Bun passes to the script's last command. If that isn't `scripts/test.ts`, the job gets no component test results and fails.
- The job doesn't call `bun run check`, so a command added only to the `check` script in `package.json` doesn't run on pull requests.

To change the Bun version, change `packageManager` in `package.json` and `bun-version` in `check.yml` together.

[drift.yml](.github/workflows/drift.yml) runs every night, not on pull requests. It fails once the oldest Conventions release that the workflows pin has been superseded for more than 7 days. The Conventions docs describe [the drift check](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/keeping-up.md#the-drift-check) in full.

The check:

1. type-checks the TypeScript, and the reference page's Vue files;
2. runs the Bun tests and the reference page's component tests (the `*.test.ts` files under `reference/`), each test within a [time limit](#the-time-limit-for-a-test);
3. reads every token file and fails on invalid JSON, an unsupported type or value, a broken or circular alias, a path set in two files, or a token one theme has and another lacks;
4. prints the ratio for each pair in `tokens/contrast.json` in each theme and fails below the [role’s minimum](docs/design.md#status-and-contrast);
5. runs the generator in memory and fails on changed, missing or extra outputs in `dist/`;
6. reads every `.vue`, `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`, `.css`, `.html`, `.htm` and `.svg` file under `reference/`, except `reference/build/`, `node_modules/` and test files (`*.test.ts` and the other script extensions), and reports [token guard violations](#the-token-guard). A test file never draws on the page, so it may use raw sizes and colours as fixtures.

Step 2, which `bun run test` runs alone, runs both test runners at the same time. It prints nothing until both have ended, then the output of the Bun tests followed by that of the component tests. A failure in one runner doesn't stop the other, so you see the failures of both.

Each failure in steps 3 to 6 names the file, the token path or the pair and its ratio. To fix drift, run `bun run generate`; never edit `dist/` by hand. `bun scripts/check.ts <directory>` and `bun scripts/generate.ts <directory>` run against another directory laid out the same way, such as a test fixture.

### The size limit

A pull request may change at most 1,500 lines of code, added and deleted lines together. Tests, lockfiles and `dist/` don't count. The job's summary on GitHub lists the counted files, biggest first. The Conventions docs list [everything left out of the count](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/workflows.md#pull-request-size).

Split a pull request over the limit. Only for a mechanical change, such as a rename or a move, add the `oversize` label instead and say why in a line of the description. With the label, the job passes at any size. Adding or removing a label reruns the count, not `check`.

### Flaky component tests

A failed Bun test always fails the `check` job. For a failed component test, it depends on whether its test file has an open issue and whether your change can reach the file. It can when it changes the test file itself or a file the test imports, directly or through other files:

| The failed component test's file | The failure |
| --- | --- |
| Has an open `flaky-test` issue | Doesn't block. The job adds it to the issue as a comment |
| Has no open issue, and your change can reach it | Blocks |
| Has no open issue, and your change can't reach it | Doesn't block. The job opens an issue for the file |

Read the failure even when it doesn't block: your change may have broken the test in a way the job can't see. The job's summary on GitHub lists each failed test file with its outcome and a link to any issue the job opened or commented on. You can also find the issues [by their label](https://github.com/dev-marzahn/elizabeth-design/issues?q=is%3Aissue+label%3Aflaky-test). Each is titled `Flaky test:` and the file's path, such as `Flaky test: reference/parts/icons.test.ts`. Leave the title and the label as they are, because the job finds the issue by them.

While the issue is open, no failed test in that file fails the job, on any pull request or on `main`. On your machine it still fails `bun run check`. Once the test is fixed, close the issue: from the next run on, the file's failures count again.

Two cases are stricter:

- **Every failed component test without an open issue fails the job** when the change has a file that is neither a component test nor imported by one, directly or through other files, such as a token file, a workflow or the lockfile, or when it removes or renames a file. Markdown files don't count. The same goes for every push to `main`.
- **Every failed component test fails the job, even with an open issue,** when a Bun test fails too, when Vitest, which runs the component tests, fails for more than its failed tests, or when the job can't write issues, as on a pull request from a fork. If a Bun test or Vitest itself caused this, the job writes no summary: its log gives the cause after `No failed test can be forgiven.`

The Conventions docs have the [rules in full](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/workflows.md#flaky-tests) and [every case in which failures count](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/workflows.md#when-failures-count).

### The time limit for a test

A test may take 2 seconds on your machine and 5 seconds on GitHub Actions. [scripts/test.ts](scripts/test.ts) sets both limits. A test that goes over fails. On your machine, a component test that times out runs once more, and fails if that run fails for any reason. If it passes the second time, the output lists it with `(retry x1)`. In the `check` job, a component test that times out can be [set aside as flaky](#flaky-component-tests) like any other failed one.

The output names each test that failed because it timed out. On your machine, a Bun test shows `this test timed out after 2000ms` and a component test `Test timed out in 2000ms`. On GitHub Actions, both say `5000ms`.

When a test times out or shows `(retry x1)`, make it do less or split it into smaller tests. To run one test file under the local limit:

```sh
bun test test/check.test.ts --timeout=2000
bunx vp test run --root reference src/ComparisonGrid.test.ts --testTimeout=2000
```

### Browser layout check

`bun run check` does not measure browser layout. When you change how the reference page looks, run the browser layout check in Chromium, Chrome's engine, and in WebKit, Safari's engine. Run it in each with a mouse, which tests the dense layout from 840 px, and with touch, which tests the touch layout at every width.

[Playwright](https://playwright.dev) runs both engines and sets the pointer. Install it in a new folder outside the checkout, so that it doesn't change `package.json`:

```sh
bun add playwright@1.63.0
bunx playwright install chromium webkit
```

Save this in the folder as `check-layout.ts`:

```ts
import { chromium, webkit } from "playwright";

const pointers = { mouse: {}, touch: { hasTouch: true, isMobile: true } };

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  for (const [pointer, options] of Object.entries(pointers)) {
    const page = await browser.newPage(options);
    await page.goto(process.argv[2]);
    const result = await page.evaluate(async () => {
      const { checkLayout } = await import("/src/layout.test.js");
      return checkLayout().then(() => "passed", (error) => error.message);
    });
    console.log(`${engine.name()}, ${pointer}: ${result}`);
  }
  await browser.close();
}
```

Run `bun run reference` in the checkout. Then run the script in the folder with the `Local` address:

```sh
bun check-layout.ts http://localhost:5173/
```

The four runs take about 3 minutes each. Each must print `passed`, as in `webkit, touch: passed`. Otherwise it prints what failed.

A pass leaves these out:

- **Overlap in a grid with too many columns:** such a grid shows up as cut text or as a page that scrolls sideways. When its samples or state names only reach into the next column, the check can miss it.
- **A font that arrives while you switch entries:** the check waits for the fonts before it goes to another entry.

The check opens every entry at 360, 390, 840, 1280 and 1920 px wide. At each width it measures these at 100%, 130% and 200% type:

| What | Must |
| --- | --- |
| Page | Not scroll sideways |
| Text in the entry | Not be cut off at any side, except the texts in `textThatMayBeCut`. Text you can scroll to doesn't count as cut off |
| Grid of frozen samples | Not stand two to a row or one to a row when its state names and samples fit in more columns |
| Value or placeholder of a one-line field, a search or a slider's amount | Fit its input, measured in the font, size, digit style and letter spacing it is drawn with, unless the field is as wide as its container in `roomForFields`. In a frozen sample at 100% type it must always fit. No box around the input may cut the input off |
| Live example | Stay within the room its card gives it |
| Letter in an avatar or provider logo | Stand in the middle of the picture's height. The picture must keep the size of its token |
| Shortcut in a search | Keep the corners of its last key inside the search's round end. In XS at 100% type it must stand `space.4` from the end |
| Catalogue links, in the rail or the drawer | Be at least as high as their text, in a list that doesn't scroll sideways |
| Live dialogs, sheets and drawers, opened one by one | Not scroll sideways, and follow the two text rules above |

`checkLayout` in [layout.test.js](reference/src/layout.test.js) runs the whole check. The checks of the list rows are in [layoutLists.js](reference/src/layoutLists.js), and the check of a grid's columns is in [layoutGrids.js](reference/src/layoutGrids.js). The measures these files share, and `atEachTypeSize`, which sets the three type sizes, are in [layoutMeasures.js](reference/src/layoutMeasures.js).

For each grid that doesn't show the full table, the check has the page draw the layouts with more columns: first the full table, then two to a row. It skips two to a row for a grid that already stands so or has only one state. It fails with the first layout in which everything fits: `the grid "Slider" stands one to a row although its samples fit in a table`. Everything fits when:

- each state name stays within its column;
- each sample stays within its cell and the grid;
- the elements and text in a sample stay within it, and within any element around them whose horizontal overflow is not `visible`;
- the text of each input fits the input.

Text in `rp-visually-hidden` and the content of `rp-scroll-x` don't count. The check measures all this itself. It doesn't use the test in [fallback.ts](reference/src/fallback.ts) by which the grid picks its layout. When you change what counts as fitting in one, change the other too.

To have the grids draw another layout, the check adds a style that hides the state names and samples, and for two to a row also makes the table too wide, sends the event of a font that starts loading, then removes the style and measures. A failure that says a grid `doesn't change to stand in a table after a late font, even with empty cells` has one of two causes:

- The grid didn't pick its layout again on that event.
- The style no longer matches the grid's classes `.state`, `.sample` and `.table`, for example after a rename in [ComparisonGrid.vue](reference/src/ComparisonGrid.vue). Change them in `layoutGrids.js` too.

Two lists in [layout.test.js](reference/src/layout.test.js) decide which text may be cut off:

- `textThatMayBeCut` holds the selectors of the name and excerpt in a list row, and of the letter in an avatar. The name and the letter have their own checks. Add a text only when [the catalogue](docs/catalogue.md#text-that-doesnt-fit) lets it end in an ellipsis.
- `roomForFields` holds the selectors of the containers that limit a field's width. The check compares a field with the closest one around it. When you put a field in a narrower container that isn't listed, add that container, or the check reports a cut text although the field fills its room.

The check finds a live overlay by the `aria-haspopup="dialog"` on the button that opens it, so set that on every such button. Build the overlay with `OverlayBody.vue` from `reference/sections/lists-overlays/parts/`: the check measures its scroll area and stops with an error when there is none.

At the same five widths, at normal type size, the check also looks for a Segmented tab narrower than its tap area. For disabled outlined buttons and icon buttons it checks the transparent border and the colour, opacity, width and radius of the visible edge. A disabled copy button must show the copy icon alone, or the check mark alone when it is disabled while it shows the check mark. At 840, 860, 920, 1280 and 1920 px, it selects a workbench item and checks that its name fits on one line and you can scroll to the end of its details. No other check runs at 860 and 920 px. It tests sliders in both left-to-right and right-to-left layouts. Each sample must fit the width of its cell, with only the grid gap between the slider's header and rail. The Pressed samples for “Set” and “Out of range” must each show a value bubble. Every pressed value bubble must stay between its sample's left and right edges.

In each grid of the control sizes entry, at normal type size, every control must be as high as the grid's height token, `--control-s`, `--control-xs` or `--control-m`. A press just inside each corner of a field's tap area must land on that field. From 1280 px, the parts must stand on one line. The label “All controls” must stand beside them from 1280 px too, except in M on touch, where it must from 1920 px. The check looks for the label again after it has enlarged the type and set it back.

At 360, 390, 840, 1280 and 1920 px, the control sizes entry and the “Field, Input, Select” entry have more checks at 100%, 130% and 200% type:

- **Control sizes:** pickers must be as high as the field beside them, and in M the tabs too.
- **Fields with their label inside:** the label and value must stand centred in the box as one block, and so must the label alone in an empty field. Neither may reach out of the box. A picker must be as high as the single-line field while its value is on one line, and one line higher for each further line.
- **Live Name and Region fields:** the check measures both at rest, with the hover look, with the focus look, and after it has cleared Name to put it in error. In every state both must be as wide as Name is at rest at the same page width and type size. They must stay within the room their card gives them, and no label, picker value, hint or error message may be cut off.

The check of the live fields stops with an error when the live example has more or fewer than two fields, or when clearing Name doesn't show “Enter a name”. When you change that message in [FieldLive.vue](reference/sections/actions-inputs/field/FieldLive.vue), change it in `checkLiveFields` in [layout.test.js](reference/src/layout.test.js) too.

`controlsPerSize` in [layout.test.js](reference/src/layout.test.js) lists what the check expects of each grid in the control sizes entry, under the grid's title. Update it when you change the grid:

| Key | Holds |
| --- | --- |
| `token`, `count` | The height token and the number of controls |
| `labelBesideFrom` | The width from which the label must stand beside the parts, for each density |
| `enlargedLikeField` | The parts that must be as high as the field at every type size, with their selectors |

At 1200 px the check opens the control sizes entry with the web fonts scaled to 50% and then to 300%, and sets them back to full size, as if the real font had arrived late. Each label must end up where it stands when the font is there from the start. If a scaled font moves no label, the check fails, because it would miss a late font.

At 360, 390, 840, 1280 and 1920 px and at 100%, 130% and 200% type, the check measures every list row in the “Lists” and “List and detail” entries, in the frozen samples and the live examples. It holds them to [the catalogue's rule for a row that runs out of room](docs/catalogue.md#listgroup-listrow-listaddrow):

- The name must be whole. The catalogue lets a longer name end in an ellipsis, but the names on the reference page are short enough to fit.
- The picture and the action must be centred on the name and excerpt.
- While the status and time stand beside the name, the name must have at least the least room.
- The status and time must stay beside the name while that leaves it its whole length and the least room. At 100% type they must never move.
- When they move, they must move together, and their line must start where the name does.
- The row must be as high as its content with `space.6` above and below, and at least `list-row`. The content is the picture or the name and excerpt, whichever is higher, plus the one or two lines of a moved status and time.

In the live example of “Lists”, at the same five widths, the check also narrows the row that has a status and a time to 60% of its width, at 90% type. The status and time then move, and the row must still follow the rules above. Its height shows whether the moved line uses the room that `list-row` leaves around the name and excerpt. The check stops with an error when no row has both a status and a time, when they don't move, or when there is no such room.

At the same widths, the check then adds sources to that example at 100%, 130% and 200% type. At each type size it presses Replay to get the starting rows back and adds three sources: with the list scrolled to its end, to its start and to its end again. Each time it waits until the list is at rest. The new row must then have its full height and be wholly in view. The check stops with an error when no row appears, or when the list still moves after 10 seconds.

The rows open with the system's motion setting, which the check doesn't change. Playwright does: it replaces the setting with full motion. To check with reduced motion, add `reducedMotion: "reduce"` to both pointers in `check-layout.ts`.

`checkLists` in [layoutLists.js](reference/src/layoutLists.js) runs these checks for the “Lists” entry, and `checkListRows` in the same file those for “List and detail”.

At the same widths and type sizes, the check goes through the live example of the “Navigation” entry. It opens Home, Library and People with the rail expanded, with the rail collapsed and with the navigation bar. In all three, no word may break inside itself. With the rail, expanded or collapsed, the check also measures the menu button and the rail:

- The menu button must show wherever the expanded rail fits: at every width at 100% and 130% type, and from 840 px at 200%.
- While the menu button shows, the rail must be as the check last set it, and the button's `aria-expanded` must say the same.
- While the menu button is hidden, the rail must be collapsed.

`checkNavigationExample` in [layout.test.js](reference/src/layout.test.js) names the three destinations, and `expandedRailMustFit` holds the widths and type sizes at which the button must show. Update them when you change the destinations or their text.

In the progress bar samples, in both directions, the fill must touch the start edge and the track the end edge. Each sample must also have the shape of its value:

- At 0% or with a missing value, the track runs the full width without a fill.
- Under 1%, the fill is as long as it is thick.
- At 60%, the fill covers 60% of the bar. At €41 of €50, it covers 82%.
- At 99%, a gap parts the fill from a track as long as it is thick.
- At 100% and past the limit, a limit of zero included, the fill runs the full width without a track.
- For failed work stopped at 60%, the fill covers 60% of the bar and the Note sits below it, as wide as the bar.

The check finds each sample's shape by a key in `progressShapes` in [layout.test.js](reference/src/layout.test.js). The key joins the grid's title, the direction and the value the bar reads out, without the limit's word: `Limits and amounts, ltr €41 of €50`. A bar without a value is `Missing`. Row and column labels are not part of the key. The check stops with an error when a sample's key is not in `progressShapes` or a key there has no sample. When a change to the samples adds, changes or removes a key, update `progressShapes`. Samples with the same key share one shape, so the check misses a removed sample while another has its key.

In the “Scrolled content” and “Scrolled choices” grids, each sample's content must be at least twice as high as the space it scrolls in. The columns must be scrolled to the start, half way and the end, and show these fades:

| Samples | At the start | Part way | At the end |
| --- | --- | --- | --- |
| Dialog, Bottom sheet, ModelPicker | Bottom | Top and bottom | Top |
| End drawer, Standing panel, which have no footer | None | Top | Top |

Each fade must lie on its edge of the scrolled content, as wide as that content and `space.24` high. Part way, at least one line of text must have its middle under each fade.

The check also opens the live Long dialog, Long bottom sheet and ModelPicker at 360, 390, 840, 1280 and 1920 px wide, in a window 800 px high and in one 320 px high:

- Each must open scrolled to the top.
- Each control in the scrolled content, focused in order and then in reverse, must be clear of the fades with its focus ring. A control taller than the space between the fades must show its start.
- When the check presses the middle control under the bottom fade, the content must not move until the release. The control must then scroll clear.
- That control, under the bottom fade again, must also scroll clear when it gets focus after a press without a release: a right press, or a press ended by a context menu, a cancelled pointer or the window losing focus.

`scrolledDialogs` and `scrolledChoices` in [layout.test.js](reference/src/layout.test.js) list the fades of each sample, by row label and in column order. The check spaces the scroll positions evenly over the columns. When you add, rename or remove a scrolled row, add or remove a column, or give a row a footer or take it away, update these lists. The check stops with an error when a listed row has a different number of samples, but it does not notice a row that is not listed.

The `checkOverlays` calls in `checksAtEveryWidth` in [layout.test.js](reference/src/layout.test.js) name each grid's title and the start of the label on each button that opens a live overlay. When you remove a grid or button, or change a grid's title or the start of a button's label, update the call, or the check stops with an error. When you add a scrolled grid, add a `checkOverlays` call for it with a list of its fades. `checksAtEveryWidth` holds one function per entry, so a second scrolled grid in an entry needs a function that runs both calls. When you add a long live overlay, add its button to the call for its entry. The fade and focus checks do not notice a grid or button that no call names.

A live overlay in a call must have controls in its scrolled content and a footer whose first button closes it. The check measures the fade above the footer and closes the overlay with that button. Without a footer, it stops with an error.

### The token guard

The guard reads `<style>` blocks and CSS files, `style` attributes, size and colour attributes such as `width` and `fill`, bound attributes such as `:style`, and the strings and numbers in scripts. Read each diagnostic as `file:line: message`. One declaration can trigger several messages.

| Message | Rejects | Fix |
| --- | --- | --- |
| `colour … is not a token` | A hex colour, a colour function such as `rgb()` or `color-mix()`, or a named colour such as `red` in a colour property, custom property, at-rule condition or standalone script string | A colour token: `var(--text)` |
| `size … is not a token` | A nonzero length in an absolute or font-relative unit, such as `12px` or `1rem`, or a nonzero bare number in a size attribute or property, such as `width: 24` in a script. Percentages, viewport units and the page's `(min-width: 840px)` condition pass | A size token: `var(--space-12)` |
| `duration … is not a token` | A nonzero literal time such as `2ms` or `0.2s` | A spring's or a duration token's property: `var(--motion-effects-fast-duration)` |
| `curve … is not a spring` | `cubic-bezier()`, `steps()`, `linear()`, or a keyword such as `ease-out` in an easing, transition or animation property or as a standalone script string | A spring easing: `var(--motion-effects-fast-easing)` |
| `transition needs a … easing in every layer` (or `animation`, `easing`, `transition-timing-function`, `animation-timing-function`) | A layer of that property with no spring easing; in CSS, a `transition-duration` or `animation-duration` whose value holds a `var()` and whose rule has no timing function is checked the same way | Give every layer a spring easing |
| `transition duration needs an explicit spring timing function` (or `animation duration`) | A script style object with `transitionDuration` or `animationDuration`, or their kebab-case keys, and no `transitionTimingFunction` or `animationTimingFunction` (or its kebab-case key) beside it | Add the timing function with a spring easing |
| `… with a literal delay` or `… with a literal time` | A number as the time argument of `setTimeout` or `setInterval`, as the options argument of `animate()`, or as a `duration`, `delay` or `endDelay` | Read the duration from a token |
| `animate needs an explicit spring easing` | An inline options object without `easing` as the second argument to `animate()` | Pass a spring easing |
| `--… is neither a token nor declared in the page` | A `var()` of a name that is neither a token nor declared on the page, often a typo | The token's name, or declare the property |
| `--motion-… cannot replace generated motion` | A page property named like a motion token | Use the generated one |
| `invalid CSS` | CSS that does not parse | Fix the syntax at that line |

`bun scripts/check.ts` runs steps 3 to 6 alone.

## Breaking changes and versions

We use epoch semver: `{EPOCH × 100 + MAJOR}.MINOR.PATCH`. The first release is `100.0.0` (epoch 1, major 0). A breaking change raises the first number and resets the other two: `100.x.y` becomes `101.0.0`.

- **Major**: a token renamed or removed, a token's `$type` changed, an output renamed, removed or moved. The apps' code must change to take it.
- **Minor**: a token or output added.
- **Patch**: a value changed, or a fix to the generator that leaves every token name as it was.

Mark a breaking commit with `!` and a `BREAKING CHANGE:` footer that says what to use instead: `feat(tokens)!: rename radius.brand to radius.control` with `BREAKING CHANGE: use radius.control in place of radius.brand.` That footer is the migration note in the release.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), scoped to the area they change: `feat(tokens): ...`, `fix(generator): ...`, `docs(catalogue): ...`, `chore(fonts): ...`. Release notes cover the commits after the last earlier commit with a version tag, whether or not that tag was published. They include all breaking changes among those commits. For non-breaking changes, they include only `feat`, `fix`, `docs`, `perf` and `chore(fonts)` commits.

The owner requests a release in a ticket. After merge, an agent pushes a `vX.Y.Z` tag on a commit in `main`’s history. The tag starts the [release workflow](.github/workflows/release.yml). A tag without the `v`, such as `100.1.0`, starts it too. Tags in any other format, such as `v100.0`, don’t.

The shared release workflow from Conventions refuses a tag that:

- is off `main`;
- has a version below `100.0.0`, such as `v99.0.0`;
- has a number with a leading zero, such as `v100.02.0`.

For such a tag the run fails. If the version is the reason, a rerun fails too. For any other tag, the workflow writes the release notes with [git-cliff](https://git-cliff.org) from [cliff.toml](cliff.toml), then waits in the GitHub environment `release` until the owner approves it. Nothing is published before that, and nothing at all for a refused tag.

To review a release, the owner opens its run in the [list of release runs](https://github.com/dev-marzahn/elizabeth-design/actions/workflows/release.yml) and reads the notes in the run's summary. **Review deployments**, with `release` selected, then offers **Approve and deploy** and **Reject**. An approval publishes a GitHub Release with those notes and no attached files. The apps [take the files from the repo at the tag](README.md#pin-a-release-in-an-app).

The Conventions docs describe [what happens when a release is rejected or expires](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/workflows.md#when-a-release-is-rejected-or-expires). They tell you to delete the pushed tag, and to do the same with [a tag refused for its version](https://github.com/dev-marzahn/conventions/blob/108.1.0/docs/workflows.md#pushing-a-tag-by-hand). That doesn't work in this repo, because a ruleset stops anyone from moving or deleting a tag. Leave the tag and do this instead:

- **To release the same commit after a rejection**, choose **Re-run failed jobs** in the run within 30 days of its start. The run then waits for a new approval.
- **After a tag off `main` was refused**, a rerun passes only once the tagged commit itself is in `main`'s history; otherwise, release a later commit on `main`.
- **To release the same commit after those 30 days, or after a refused version**, push a tag with a new, valid version on it. The notes list every change the unpublished tag would have released. Create the tag with `git tag -a`: with a lightweight tag, the run fails while it writes the notes, or heads them with the old tag's version. An annotated tag fails too when it sorts before the old one as text, as `v100.10.0` does before `v100.9.0`, and `v100.2.0` before `v99.0.0`. In that case, release a later commit.
- **To release a later commit**, push a tag with a new, valid version on it. Its notes leave out every commit in the unpublished tag's history, breaking changes included. After the release is published, edit its notes on GitHub and add the missing entries from the summary of the unpublished tag's run. GitHub [allows this on an immutable release](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases). The run of a refused tag has no notes in its summary. To list the missing entries, run git-cliff in a checkout that has both tags and the current `origin/main`: `git cliff "<last published tag>..$(git merge-base origin/main <refused tag>)"`.
