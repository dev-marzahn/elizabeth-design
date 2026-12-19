# Contributing

## Setup

Install [Bun](https://bun.sh) at the version `packageManager` names in `package.json`, then:

```sh
bun install
bun run check
```

## Layout

| Path | Holds |
| --- | --- |
| `tokens/shared.json` | Mode-independent tokens: spacing, radius, type, motion and fixed neutrals (these vary by app using the light accent share) |
| `tokens/light.json`, `tokens/dark.json` | Shared colours and shadows for each mode |
| `tokens/regent/`, `tokens/gloriana/` | Each app's accent set, one file per mode |
| `tokens/contrast.json` | The contrast pairs the check measures |
| `generator/` | Turns the tokens into each output |
| `dist/` | The generated outputs; never edit them by hand |
| `dist/regent.css` | Regent's custom properties: `:root` for light, `.dark` for the values that change, and a Tailwind `@theme inline` block |
| `dist/ElizabethTokens.kt` | Gloriana's Compose values: `ElizabethTokens` for shared tokens, `ElizabethLight` and `ElizabethDark` schemes |
| `dist/swatches.html` | Every token in the four themes, with motion played on request; open it from a checkout so the fonts load |
| `scripts/` | The `generate` and `check` commands: reading and validating tokens, contrast, comparing outputs, and the reference page's token guard |
| `test/` | The Bun tests, some on fixtures in `test/fixtures/` |
| `reference/` | The component reference page, a Vue app served by Vite+ |
| `reference/src/` | The page shell: layout, accent and mode switches, catalogue links, the entry frame, and its component tests |
| `reference/sections/` | One folder per catalogue section, holding its entries and their components |
| `reference/parts/` | The components and helpers shared across sections and the shell: see [Shared parts](#shared-parts) |
| `reference/build/` | The page's stylesheet, built from the tokens in memory, and the Vue type-check |

Each app's theme is `shared.json`, its mode's file and its own accent file for that mode, merged. A token path may appear in only one of them.

## Add or change a token

1. Pick the file from the layout above. A colour that is the same for both apps goes in `light.json` and `dark.json`, with a value in each. An accent colour goes in all four accent files. An app's file holds only the `accent` group of colours and shadows. Its group prefix belongs to the source, not the public names: `accent.accent` becomes `accent`, `accent.shadow.warm` becomes `shadow.warm`. Use source paths in aliases and public names in contrast pairs. All themes must have the same paths and types.
2. Give every token a `$type`. Start paths with a letter and use ASCII letters, digits and hyphens within each segment. For example, add this property alongside `text` in **both** `tokens/light.json` and `tokens/dark.json`, keeping the existing tokens:

   ```json
   {
     "supporting-text": { "$type": "color", "$value": "{text-muted}" }
   }
   ```

   To reuse another token's value, write its path in braces as the value: `"$value": "{text.primary}"`. Both tokens must have the same `$type`. Shared aliases can only reference shared tokens. Mode aliases can reference shared tokens or tokens in the same mode file. Only accent files can reference accent colours.

   A neutral colour or shadow is written once, with Regent's value, and marked `"$extensions": { "elizabeth-design": { "neutral": true } }`. Every other app gets it with its chroma scaled to that app's accent: warmth is the cosine of the accent's OKLCH hue minus 75°, and the share kept is 1 − (Regent's warmth − the app's warmth) / 2 for that mode. Lightness and hue stay; a colour with chroma under 0.0005 passes through. Neutrals in `shared.json` use the light share. Mark the original token in a shared or mode file, never an alias.
3. If the token is a text or control colour, add every background it appears on to `tokens/contrast.json`:

   ```json
   [
     { "foreground": "supporting-text", "background": "surface", "role": "text" }
   ]
   ```

   A translucent background needs `"over"`, the opaque token it lies on: `{ "foreground": "accent-fg", "background": "accent-chip", "over": "accent", "role": "control" }`. The one exception to a token path is `"over": "#ffffff"`: the fixed opaque white reference for the brightest possible picture, independent of the label colour. The check rounds only the inputs to emitted 8-bit sRGB channels with CSS decimal alpha or Kotlin byte alpha. It keeps fractional channels when blending layers and measuring luminance. `text` needs 4.5:1 and `control` needs 3:1, in every theme.
4. Run `bun run generate`, then `bun run check`, and commit the token files and `dist/` together.

### Supported types and values

| `$type` | `$value` |
| --- | --- |
| `color` | `{ "colorSpace": "srgb", "components": [r, g, b], "alpha": a }`, each from 0 to 1; `alpha` is optional, and an optional `"hex": "#rrggbb"` must match the components |
| `dimension` | `{ "value": 16, "unit": "px" }`; the unit is `px` or `rem` |
| `duration` | `{ "value": 200, "unit": "ms" }`; the unit is `ms` or `s` |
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

`bun run reference` serves the page and prints its address. It builds all four themes from the token files in memory, so a token change shows on save without `bun run generate`. The accent and mode switches set `data-app` and `data-mode` on `<html>`, and every colour, size and motion on the page follows them.

The viewport alone sets the layout and the density, never the page's content:

- At 840 px of viewport width and up, the catalogue links sit in a side rail; below 840 px they move into a drawer opened from the top bar.
- `data-density` on `<html>` is `dense` at 840 px and up when the primary pointer is fine, such as a mouse or trackpad, and `touch` otherwise.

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

`reference/parts/` holds the components and helpers that more than one section, or the shell, draws. Those that only one section's entries share go in a `parts/` folder inside that section, such as `reference/sections/content-feedback/parts/`. An entry imports a part and never copies it. When a section needs a component another section built, move that component into `reference/parts/` and import it from both.

| File | What it gives |
| --- | --- |
| `Button.vue` | A text button: a `tone` and a `size` from `buttons.ts`, a `shape`, an optional trailing `icon`, `busy`, `disabled`, a `lead` slot before the label, and a `press` event |
| `IconButton.vue` | A button with only an icon: `icon` and `label` (its accessible name and tooltip), `tone`, `size`, `shape`, a `width` of `narrow`, `uniform` or `wide`, `on` for a toggle drawn filled, `disabled`, and a slot that replaces the icon |
| `BackButton.vue` | A text-tone Button showing a back icon and its `destination`, with "Back to" the destination as its accessible name, or a back IconButton without one |
| `SwitchMark.vue` | The switch's track and thumb, drawn from `on`, with optional `icons`, and with `standalone` its own state layer and focus ring for a row that does not react itself; the thumb grows while its `rp-control` is pressed and greys while it is disabled |
| `Icon.vue`, `icons.ts` | One icon by `name` from the glyph table `iconPaths` in `icons.ts`, at `default`, `small` or `inline` size, `filled` where the glyph has a closed shape; to add a glyph, add its paths to the table |
| `ProgressArc.vue` | The open ring a busy control shows in place of its icon |
| `Segmented.vue` | A segmented control whose `v-model` is one of its `options`: a `caption` shown above it that names the group, optional `labels`, an `arrangement` of `scroll`, `beside` or `fill`, and `lookOn`, the option that shows the `look` |
| `TextInput.vue` | A field box with its input: a `kind` of `single`, `search`, `multiline`, `masked` or `read-only`; its class and style go on the box, every other attribute on the input |
| `SearchInput.vue`, `search.ts`, `Kbd.vue` | The search field with its scope hint ("Search 12 notes"), clear button and keyboard shortcut |
| `Reveal.vue` | Opens and closes its slot from zero height, by `open`; `instant` skips the transition |
| `buttons.ts` | The button tones, sizes and shapes, `hasContainer` and `carriesChip` for each tone, and `sizeRules`: the label type and icon sizes at each size |
| `states.ts` | The state names and their `is-` classes: `controlState` and `interactionStates` turn a state into the `look` and `disabled` a part takes, `interactionFlags` and `hasFlag` read its classes, `named` looks up a sample's variant or state, and `comparison` and `grid` build a size for an entry's `sizes`, taking the samples' width last |
| `press.ts` | `usePressDemo`: presses and releases a control for an entry's Replay |
| `placement.ts` | `placementOf`: whether a menu opens below or above its anchor, and whether it lines up with the anchor's start or end edge, so it stays in the viewport in either text direction |
| `motion.ts` | Spring and token durations read from the page, `motionReduced`, and `jump`, `restartTransition`, `moveFrom` and `useShowAgain` to replay or skip a transition |
| `parts.css` | The global `rp-` classes, loaded once by the page: `rp-control`, `rp-reach`, `rp-bare`, `rp-button`, `rp-state-layer`, `rp-fills`, `rp-field-box`, `rp-bare-input`, `rp-scroll-x`, `rp-visually-hidden`, `rp-jump`, `rp-reveal`, and the `rp-overlay`, `rp-fade` and `rp-fade-default` transitions |

A part takes the state a sample freezes through its `look` prop (`is-hover`, `is-focus` or `is-pressed`) and its `disabled` prop, so a sample turns its `state` into both with `controlState` or a table built from `interactionStates`. Only the parts declare `rp-` classes; a section uses them and names its own classes without the prefix.

### The entry frame

An entry (`Entry` in `reference/src/entry.ts`) is what the frame needs to show one component:

| Field | What it is |
| --- | --- |
| `id` | The heading's id and the link target in the address (`#button`); unique across the page |
| `name` | The heading |
| `rule` | The catalogue rule, in one or two sentences |
| `sample` | A component that draws one cell. It gets `size`, `variant` and `state` as string props and must show that state without being touched |
| `sizes` | One comparison grid per size: a `title`, its `variants` (rows), `states` (columns) and the samples' `width`. `sharedStates` in `entry.ts` holds the catalogue's six: Rest, Hover, Focus, Pressed, Disabled, Loading. `width` is required: `"fixed"` keeps each sample at its own size, centred in its cell, and `"own"` stretches it to fill its column, no narrower than `space-32` × 5 |
| `live` | Optional: a working copy, with a `prompt` (its heading), an `instruction`, the `component` and `replayable` (`true` or `false`). With `replayable: true` the frame shows a Replay button, and the component must expose `replay()` (`defineExpose({ replay })`); without it, pressing Replay throws an error naming the entry. The optional `containsPanel: true` drops the frame's own panel for a component that draws one |

Grid cells are inert and switch off transitions and animations, so a sample never takes focus or clicks and holds its state still. In either layout a grid shows the full table while its samples fit, then each variant's states two to a row, then one to a row. A sample stops fitting when it reaches past its cell or the grid's edge, when the component it draws reaches past the sample, or when it cuts off content: an element inside it whose horizontal overflow is not `visible`, such as an ellipsised name, holds content wider than itself. Two classes from `reference/parts/parts.css` exempt an element and everything inside it from counting as cut off:

- `rp-scroll-x`, for content that scrolls sideways by design, such as a CodeBlock's line;
- `rp-visually-hidden`, for text only a screen reader reads.

A scroller without `rp-scroll-x` counts as cutting off its content.

### Values on the page

Write every colour, size and motion as a token's custom property, named from its path in kebab case: `var(--space-16)`, `var(--accent)`, `var(--type-label-large-touch-size)`. On top of the tokens the page has:

- a duration and an easing for each spring: `var(--motion-spatial-fast-duration)` and `var(--motion-spatial-fast-easing)`, for `spatial` or `effects` and `fast`, `default` or `slow`;
- one alias for each token with a `dense` and a `touch` form, without that segment, which follows the page's density: `var(--target)`, `var(--type-label-large-size)`;
- a class per type role that sets its family, weight, size, line height and tracking: `type-label-large`, `type-body-medium`.

A custom property the page declares itself, such as `--inset: var(--space-8)`, can be used anywhere on the page. An `@media`, `@container` or `@supports` condition cannot read a token, so the guard fails a size in one; a section's condition names a feature, such as `prefers-reduced-motion`, never a width. The page's one width is the layout and density breakpoint, the literal `(min-width: 840px)` in `reference/src/viewport.ts`, and a section never repeats it. The guard lets that condition through wherever it appears and fails any other width in a condition or a script. Only the top bar's switches and the comparison grids measure whether their content fits. The shell's own reduced-motion rule turns off every CSS transition and animation on the page. A section adds a reduced-motion rule only for motion the shell's rule does not cover, such as `scroll-behavior: smooth`; a script asks `motionReduced()` from `reference/parts/motion.ts`.

## The check

`bun run check` runs on every pull request to `main` as the GitHub Actions job `check`, and a pull request cannot merge without it. It:

1. type-checks the TypeScript, and the reference page's Vue files;
2. runs the Bun tests, and the reference page's component tests;
3. reads every token file and fails on invalid JSON, an unsupported type or value, a broken or circular alias, a path set in two files, or a token one theme has and another lacks;
4. measures every contrast pair in each of the four themes and prints the ratio; a pair below its role's minimum fails;
5. runs the generator in memory and fails when a file in `dist/` differs from what it makes, is missing, or is no longer made;
6. reads every `.vue`, `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`, `.css`, `.html`, `.htm` and `.svg` file under `reference/`, except `reference/build/`, `node_modules/` and component tests (`*.test.ts` and the other script extensions), and fails on any value on the page that is not a token (the token guard). A component test never draws on the page, so it may use raw sizes and colours as fixtures.

Each failure names the file, the token path or the pair and its ratio. To fix drift, run `bun run generate`; never edit `dist/` by hand. `bun scripts/check.ts <directory>` and `bun scripts/generate.ts <directory>` run against another directory laid out the same way, such as a test fixture.

### The token guard

The guard reads `<style>` blocks and CSS files, `style` attributes, size and colour attributes such as `width` and `fill`, bound attributes such as `:style`, and the strings and numbers in scripts. Each failure is one line, `file:line: message`, under the check's heading:

```text
The check failed:
  reference/sections/actions-inputs/chip/Chip.vue:9: transition needs a motion.spatial.* or motion.effects.* easing in every layer
  reference/sections/actions-inputs/chip/Chip.vue:9: duration 150ms is not a token
  reference/sections/actions-inputs/chip/Chip.vue:9: curve ease-out is not a spring; use motion.spatial.* or motion.effects.*
```

| Message | Rejects | Fix |
| --- | --- | --- |
| `colour … is not a token` | A hex colour, a colour function such as `rgb()` or `color-mix()`, or a named colour such as `red` | A colour token: `var(--text)` |
| `size … is not a token` | A length in `px`, `rem`, `em` or another absolute or font-relative unit, or a bare number in a size attribute; zero, `%`, `fr` and viewport units pass, and so does the page's breakpoint `(min-width: 840px)` (see [Values on the page](#values-on-the-page)) | A size token: `var(--space-12)` |
| `duration … is not a token` | A time in `ms` or `s` | A spring's or a duration token's property: `var(--motion-effects-fast-duration)` |
| `curve … is not a spring` | `cubic-bezier()`, `steps()`, `linear()`, or a keyword such as `ease-out` | A spring easing: `var(--motion-effects-fast-easing)` |
| `transition needs a … easing in every layer` (or `animation`, `easing`, `transition-timing-function`, `animation-timing-function`) | A layer of that property with no spring easing; in CSS, a `transition-duration` or `animation-duration` whose value holds a `var()` and whose rule has no timing function is checked the same way (a literal time there is a `duration … is not a token`) | Give every layer a spring easing |
| `transition duration needs an explicit spring timing function` (or `animation duration`) | A script style object with `transitionDuration` or `animationDuration`, or their kebab-case keys, and no `transitionTimingFunction` or `animationTimingFunction` (or its kebab-case key) beside it | Add the timing function with a spring easing |
| `… with a literal delay` or `… with a literal time` | A number as the time argument of `setTimeout` or `setInterval`, as the options argument of `animate()`, or as a `duration`, `delay` or `endDelay` | Read the duration from a token |
| `animate needs an explicit spring easing` | An `animate()` call whose options have no `easing` | Pass a spring easing |
| `--… is neither a token nor declared in the page` | A `var()` of a name that is neither a token nor declared on the page, often a typo | The token's name, or declare the property |
| `--motion-… cannot replace generated motion` | A page property named like a motion token | Use the generated one |
| `invalid CSS` | CSS that does not parse | Fix the syntax at that line |

`bun scripts/check.ts` runs steps 3 to 6 alone.

## Breaking changes and versions

Releases follow semver; the apps pin a tag.

- **Major**: a token renamed or removed, a token's `$type` changed, an output renamed, removed or moved. The apps' code must change to take it.
- **Minor**: a token or output added.
- **Patch**: a value changed, or a fix to the generator that leaves every token name as it was.

Mark a breaking commit with `!` and a `BREAKING CHANGE:` footer that says what to use instead: `feat(tokens)!: rename text.primary to text.body` with `BREAKING CHANGE: text.primary is now text.body; rename every use.` That footer is the migration note in the release.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), scoped to the area they change: `feat(tokens): ...`, `fix(generator): ...`, `docs(catalogue): ...`, `chore(fonts): ...`. Release notes include all breaking changes. For non-breaking changes, they include only `feat`, `fix`, `docs`, `perf` and `chore(fonts)` commits.

The maintainer cuts a release by tagging `main` (`v1.2.0`) and writing its notes with [git-cliff](https://git-cliff.org): `git-cliff --tag v1.2.0 --latest`. The configuration is `cliff.toml`.
