# Elizabeth Design

The design system Regent and Gloriana share: one source for their colours, type, spacing, radius, shadow and motion, plus the rules for their components.

## Language

### Tokens

**Token**:
One named design value of one type, such as a colour, a dimension or a duration.
_Avoid_: Variable, constant, style

**Token path**:
A token's name, written as its groups and its own name joined by dots (`text.primary`). It is the same in every output apart from casing and separators.
_Avoid_: Key, token id

**Group**:
A named set of tokens or further groups that gives their paths a shared prefix.
_Avoid_: Category, namespace

**Alias**:
A token whose value is another token of the same type, written as `{that.path}`.
_Avoid_: Reference, link, semantic token

### Themes

**App**:
A product that takes its look from Elizabeth Design: Regent or Gloriana.
_Avoid_: Consumer, client, brand

**Accent set**:
The colours and shadows that differ between apps, led by `accent`. Each app has one, with the same token paths.
_Avoid_: Brand colours, primary palette

**Neutral**:
A shared colour or shadow written once with Regent's value, whose chroma every other app scales to its own accent's warmth.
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
What a contrast pair's foreground is: text (needs 4.5:1) or a control (needs 3:1).

**Output**:
A file the generator writes from the tokens, either for an app to check in or for people to view as a swatch page. Nobody edits one by hand.
_Avoid_: Build, artifact, export

**Drift**:
A committed output that differs from what the generator makes from the tokens.

### Components

**Component catalogue**:
The written rules for each shared component: its variants, states and the tokens it uses. Each app builds the component itself.
_Avoid_: Component library, UI kit

**Release**:
A semver tag of this repo whose outputs an app pins.
_Avoid_: Build, drop
