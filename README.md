# Elizabeth Design

The design system Regent and Gloriana share. It is the one source for their look: colours, type and fonts, spacing, radius, shadow, motion, and the rules for each component. The two apps differ only in their accent colours: Regent keeps its dusty rose, Gloriana uses the purple of its icon.

The tokens are written once, as [W3C design-token JSON](https://www.designtokens.org/tr/2025.10/format/), and a generator turns them into the file each app reads. Nobody copies a value by hand. Component code is not shared: the [component catalogue](docs/catalogue.md) describes each component's variants, states and rules, and each app builds it.

## What a release holds

| File | For | What it is |
| --- | --- | --- |
| `dist/regent.css` | Regent (Next.js, Tailwind v4) | CSS custom properties for light and dark, and the Tailwind `@theme` that maps them |
| `dist/ElizabethTokens.kt` | Gloriana (Compose Multiplatform) | A Kotlin source file with every token, and the light and dark colours |
| `dist/swatches.html` | People | A page showing every token in both apps' themes, light and dark |
| `fonts/` | Both apps | The bundled fonts and their licences |

Every text and control colour pair in every theme meets WCAG AA. The check enforces this.

## Pin a release in an app

An app checks in its output and the release it came from. It does not need Bun or this repo to build.

1. Choose a release from the [tags](https://github.com/dev-marzahn/elizabeth-design/tags), for example `v1.0.0`, and read its notes for breaking changes.
2. Write the tag into one file in the app, such as `design-tokens.version`, so every script reads the same release.
3. Download the app's output from that tag into the app, in place of the old one:

   ```sh
   curl -fsSL "https://raw.githubusercontent.com/dev-marzahn/elizabeth-design/$(cat design-tokens.version)/dist/regent.css" \
     -o src/app/elizabeth.css
   ```

   Gloriana downloads `dist/ElizabethTokens.kt` to its theme package instead. When fonts change, download the pinned tag's archive and unpack it in a fresh directory:

   ```sh
   tag=$(cat design-tokens.version)
   tmp=$(mktemp -d)
   curl -fsSL "https://github.com/dev-marzahn/elizabeth-design/archive/refs/tags/$tag.tar.gz" -o "$tmp/release.tar.gz" &&
     tar -xzf "$tmp/release.tar.gz" -C "$tmp"
   ```

   Replace the app's bundled fonts with the contents of `"$tmp"/*/fonts/`, including every licence.
4. Commit the version file and the output together.
5. In the app's CI, download the same file again to a temporary path and fail when it differs from the checked-in copy (`cmp`), so nobody can hand-edit the app's copy.

To move to a new release, change the version file and repeat step 3. A new major version can rename or remove tokens: its notes list each one and what to use instead.

## The component reference page

`reference/` is a page that draws the catalogue's components from the tokens: each component in every variant and state side by side and, where it has one, a working copy to try with its motion to replay. Two switches show it in Regent's or Gloriana's accent, light or dark. A component appears on the page once its section lists it; [CONTRIBUTING.md](CONTRIBUTING.md#the-component-reference-page) says how.

To open it, run this from a checkout and open the `Local` address it prints:

```sh
bun install
bun run reference
```

The page is a picture to check each app's build of a component against, not code to share. No app imports from it, nothing in `dist/` comes from it, and it is not among the files a release asks an app to pin.

## Work on the tokens

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to add or change a token, regenerate the outputs and run the check. [GLOSSARY.md](GLOSSARY.md) defines the terms.

## Licence

MIT, see [LICENSE](LICENSE). Each bundled font keeps its own licence, next to it in `fonts/`.
