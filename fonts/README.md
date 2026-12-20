# Fonts

The static faces both apps bundle, unchanged from their upstream release archives. Each family's folder holds its licence, the SIL Open Font License 1.1, in `OFL.txt`. [Type](../docs/design.md#type) says how the apps use them.

| Directory | Release archive |
| --- | --- |
| `inter/` | [Inter-4.1.zip](https://github.com/rsms/inter/releases/tag/v4.1) |
| `literata/` | [3.103.zip](https://github.com/googlefonts/literata/releases/tag/3.103) |
| `jetbrains-mono/` | [JetBrainsMono-2.304.zip](https://github.com/JetBrains/JetBrainsMono/releases/tag/v2.304) |

## Layout

Each family has two folders with the same faces:

- `web/` holds WOFF2 files for Regent, named as upstream names them (`Inter-SemiBold.woff2`).
- `compose/` holds TTF files for Gloriana's `composeResources/font/`, named in lower snake case because Android resource names allow only `a-z`, `0-9` and `_` (`inter_semibold.ttf`).

| Family | Weight | Style | `web/` | `compose/` |
| --- | --- | --- | --- | --- |
| Inter | 400 | upright | `Inter-Regular.woff2` | `inter_regular.ttf` |
| Inter | 500 | upright | `Inter-Medium.woff2` | `inter_medium.ttf` |
| Inter | 600 | upright | `Inter-SemiBold.woff2` | `inter_semibold.ttf` |
| Literata | 400 | upright | `Literata-Regular.woff2` | `literata_regular.ttf` |
| Literata | 400 | italic | `Literata-Italic.woff2` | `literata_italic.ttf` |
| Literata | 700 | upright | `Literata-Bold.woff2` | `literata_bold.ttf` |
| Literata | 700 | italic | `Literata-BoldItalic.woff2` | `literata_bold_italic.ttf` |
| JetBrains Mono | 400 | upright | `JetBrainsMono-Regular.woff2` | `jetbrains_mono_regular.ttf` |

## Changing a font

Adding, removing or swapping a font, or changing its version, needs the maintainer's approval of the font and its licence first. Take the files from the upstream release, unchanged, update both folders and this file, and follow the [font commit convention](../CONTRIBUTING.md#commits-and-releases).
