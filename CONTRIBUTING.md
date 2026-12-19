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
| `scripts/` | The `generate` and `check` commands: reading and validating tokens, contrast, comparing outputs |
| `test/` | Tests of the check, on fixtures in `test/fixtures/` |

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

## The check

`bun run check` runs on every pull request to `main` as the GitHub Actions job `check`, and a pull request cannot merge without it. It:

1. type-checks the TypeScript;
2. runs the tests;
3. reads every token file and fails on invalid JSON, an unsupported type or value, a broken or circular alias, a path set in two files, or a token one theme has and another lacks;
4. measures every contrast pair in each of the four themes and prints the ratio; a pair below its role's minimum fails;
5. runs the generator in memory and fails when a file in `dist/` differs from what it makes, is missing, or is no longer made.

Each failure names the file, the token path or the pair and its ratio. To fix drift, run `bun run generate`; never edit `dist/` by hand. `bun scripts/check.ts <directory>` and `bun scripts/generate.ts <directory>` run against another directory laid out the same way, such as a test fixture.

## Breaking changes and versions

Releases follow semver; the apps pin a tag.

- **Major**: a token renamed or removed, a token's `$type` changed, an output renamed, removed or moved. The apps' code must change to take it.
- **Minor**: a token or output added.
- **Patch**: a value changed, or a fix to the generator that leaves every token name as it was.

Mark a breaking commit with `!` and a `BREAKING CHANGE:` footer that says what to use instead: `feat(tokens)!: rename text.primary to text.body` with `BREAKING CHANGE: text.primary is now text.body; rename every use.` That footer is the migration note in the release.

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), scoped to the area they change: `feat(tokens): ...`, `fix(generator): ...`, `docs(catalogue): ...`, `chore(fonts): ...`. Release notes include all breaking changes. For non-breaking changes, they include only `feat`, `fix`, `docs`, `perf` and `chore(fonts)` commits.

The maintainer cuts a release by tagging `main` (`v1.2.0`) and writing its notes with [git-cliff](https://git-cliff.org): `git-cliff --tag v1.2.0 --latest`. The configuration is `cliff.toml`.
