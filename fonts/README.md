# Fonts

The static faces both apps bundle, unchanged from their upstream releases. Each family keeps its licence, `OFL.txt`, next to its files. No app should synthesise a weight or an italic this folder lacks.

| Family | Role | Version | Licence | Source | Weights |
| --- | --- | --- | --- | --- | --- |
| Inter | UI | 4.1 | SIL Open Font License 1.1 | [rsms/inter v4.1](https://github.com/rsms/inter/releases/tag/v4.1), `Inter-4.1.zip` | 400, 500, 600 upright |
| Literata | Display | 3.103 | SIL Open Font License 1.1 | [googlefonts/literata 3.103](https://github.com/googlefonts/literata/releases/tag/3.103), `3.103.zip`, default optical size | 400, 700, upright and italic |
| JetBrains Mono | Mono | 2.304 | SIL Open Font License 1.1 | [JetBrains/JetBrainsMono v2.304](https://github.com/JetBrains/JetBrainsMono/releases/tag/v2.304), `JetBrainsMono-2.304.zip` | 400 upright |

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

Adding, removing or swapping a font, or changing its version, needs the maintainer's approval of the font and its licence first. Take the files from the upstream release, unchanged, update both folders and this file, and commit with `chore(fonts): ...` so the change appears in the release notes.
