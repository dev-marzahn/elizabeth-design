# Elizabeth Design

## Language

### Tokens

**Token**:
One named design value of one type, such as a colour, a dimension or a duration.
_Avoid_: Variable, constant, style

**Token path**:
A token's name including its groups, separated by dots (`radius.brand`). See [source paths and public names](CONTRIBUTING.md#add-or-change-a-token).
_Avoid_: Key, token id

**Group**:
A named set of tokens or further groups that gives their paths a shared prefix.
_Avoid_: Category, namespace

**Alias**:
A token that takes its value from another token.
_Avoid_: Reference, link, semantic token

### Themes

**App**:
A product that takes its look from Elizabeth Design: Regent or Gloriana.
_Avoid_: Consumer, client, brand

**Accent set**:
The colours that differ between apps, led by `accent`. Each app has one, with the same token paths.
_Avoid_: Brand colours, primary palette

**Neutral**:
A shared colour or shadow [tinted to suit the app's accent](docs/design.md#neutrals).
_Avoid_: Grey, base colour

**Mode**:
Light or dark.
_Avoid_: Scheme, appearance

**Theme**:
One app's accent set in one mode, together with every shared token: the complete set of values an app shows in that mode.
_Avoid_: Variant, skin

### Checks

**Contrast pair**:
A foreground and a background colour token that appear together on screen, with the role that sets the contrast they need.
_Avoid_: Colour combination

**Role**:
What a contrast pair's foreground is, text or a control, which sets the [ratio it needs](docs/design.md#status-and-contrast).

**Output**:
A [file generated from the tokens](README.md#what-a-release-holds).
_Avoid_: Build, artifact, export

**Drift**:
A committed output that differs from what the generator makes from the tokens.

### Components

**Component catalogue**:
The [rules for each component](docs/catalogue.md#component-catalogue): its variants, states and tokens.
_Avoid_: Component library, UI kit

### Releases

**Release**:
A [tagged revision](CONTRIBUTING.md#commits-and-releases) of the design system.
_Avoid_: Build, drop
