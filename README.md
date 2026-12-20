# Elizabeth Design

Regent and Gloriana share a design system. Choose the app’s [accent set](docs/design.md#accent-sets), take its generated values from a checkout and follow the [component catalogue](docs/catalogue.md#component-catalogue).

## What a release holds

| File | For | What to use |
| --- | --- | --- |
| `dist/regent.css` | Regent (Next.js, Tailwind v4) | CSS custom properties under `:root` for light, `.dark` for dark overrides and a Tailwind `@theme inline` mapping |
| `dist/ElizabethTokens.kt` | Gloriana (Compose Multiplatform) | `ElizabethLight` and `ElizabethDark` for colours (including fixed colours) and shadows, `ElizabethTokens` for everything else |
| `dist/swatches.html` | Visual review | Compare swatches across apps and modes and play motion samples. Open the file from a checkout so the fonts load. |
| `fonts/` | Both apps | [Font files and licences](fonts/README.md#fonts) |

See [the check](CONTRIBUTING.md#the-check) for WCAG AA coverage of the pairs in [tokens/contrast.json](tokens/contrast.json).

## Pin a release in an app

1. Choose a commit from your checkout or a [release tag](https://github.com/dev-marzahn/elizabeth-design/tags). For an upgrade, read the [migration notes](CONTRIBUTING.md#breaking-changes-and-versions).
2. Record the full commit ID or tag in the app’s version file. Copy the app’s [output](#what-a-release-holds) from that revision into Regent’s stylesheet directory or Gloriana’s theme package. Take the [fonts](fonts/README.md#layout) and their licences from the same revision.
3. Commit the version file and the copied files together. In the app’s CI, compare the copies byte for byte with that revision and fail on any difference.

## The component reference page

Compare your app with the samples in `reference/`. Switch apps and modes, try the live examples and replay their motion.

From the checkout, run these commands and open the `Local` address:

```sh
bun install --frozen-lockfile
bun run reference
```

See [the reference page guide](CONTRIBUTING.md#the-component-reference-page) to add an example.

## Work on the tokens

Edit the [design-token JSON](https://www.designtokens.org/tr/2025.10/format/) and [regenerate the outputs](CONTRIBUTING.md#add-or-change-a-token). See the [glossary](GLOSSARY.md#language) for terms.

## Licence

[MIT](LICENSE), except for the [fonts](fonts/README.md#fonts).
