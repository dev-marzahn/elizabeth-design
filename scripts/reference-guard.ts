import postcss from "postcss";
import { scriptValues, type Hit, type StyleValue } from "./reference-script.ts";

export interface SourceFile {
  readonly path: string;
  readonly text: string;
}

const namedColours = new Set(
  ("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue " +
    "chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey " +
    "darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray " +
    "darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen " +
    "fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
    "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen " +
    "lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime " +
    "limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue " +
    "mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
    "olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum " +
    "powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver " +
    "skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white " +
    "whitesmoke yellow yellowgreen canvas canvastext linktext visitedtext activetext buttonface buttontext buttonborder field " +
    "fieldtext highlight highlighttext selecteditem selecteditemtext mark marktext graytext accentcolor accentcolortext")
    .split(" "),
);

const lengthUnits = "px|r?(?:em|ex|ch|cap|ic|lh)|pt|pc|in|cm|mm|q";
const length = new RegExp(`(?<![\\w.#-])-?(\\d*\\.)?\\d+(${lengthUnits})(?![\\w-])`, "gi");
const duration = /(?<![\w.#-])-?(\d*\.)?\d+(ms|s)(?![\w-])/gi;
const hexColour = /(?<![\w&])#[0-9a-f]{3,8}(?![\w-])/gi;
const colourFunction = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/gi;
const curveFunction = /(?<![\w-])(cubic-bezier|steps|linear)\(/gi;
const easingKeyword = /(?<![\w-])(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)(?![\w-])/gi;
const springEasing = /var\(--motion-(spatial|effects)-(fast|default|slow)-easing\)/;
const customPropertyUse = /var\(\s*--([\w-]+)/g;
const dimension = /^(width|height|inline-size|block-size|stroke-width|font-size|r|rx|ry|x|y|cx|cy)$/i;
const colourProperty = /color|background|border|outline|fill|stroke|shadow|caret|accent|text-decoration|column-rule/i;
const motionProperty = /^(easing|(transition|animation)(-timing-function)?)$/i;

function* matches(pattern: RegExp, text: string): Generator<RegExpExecArray> {
  pattern.lastIndex = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) yield match;
}

function topLevelLayers(value: string): string[] {
  const layers: string[] = [];
  let depth = 0;
  let layer = "";
  for (const character of value) {
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (character === "," && depth === 0) {
      layers.push(layer.trim());
      layer = "";
    } else {
      layer += character;
    }
  }
  return [...layers, layer.trim()];
}

function isZero(text: string): boolean {
  return Number.parseFloat(text) === 0;
}

const pageExpandedBreakpoint = /\(\s*min-width\s*:\s*840px\s*\)/gi;

function withoutPageBreakpoint(text: string): string {
  return text.replace(pageExpandedBreakpoint, condition => " ".repeat(condition.length));
}

function valueHits(text: string, offset: number, property: string): Hit[] {
  const hits: Hit[] = [];
  const add = (index: number, message: string) => hits.push({ at: offset + index, message });
  for (const match of matches(hexColour, text)) add(match.index, `colour ${match[0]} is not a token`);
  for (const match of matches(colourFunction, text)) add(match.index, `colour ${match[1]}() is not a token`);
  for (const match of matches(length, withoutPageBreakpoint(text))) if (!isZero(match[0])) add(match.index, `size ${match[0]} is not a token`);
  for (const match of matches(duration, text)) if (!isZero(match[0])) add(match.index, `duration ${match[0]} is not a token`);
  for (const match of matches(curveFunction, text)) add(match.index, `curve ${match[1]}() is not a spring; use motion.spatial.* or motion.effects.*`);
  if (dimension.test(property) && /^-?[\d.]+$/.test(text) && !isZero(text)) add(0, `size ${text} is not a token`);
  if (colourProperty.test(property) || property.startsWith("--") || property.startsWith("@")) {
    for (const match of matches(/(?<![\w-])[a-z]+(?![\w(-])/gi, text)) {
      if (namedColours.has(match[0].toLowerCase())) add(match.index, `colour ${match[0]} is not a token`);
    }
  }
  if (motionProperty.test(property)) {
    for (const match of matches(easingKeyword, text)) add(match.index, `curve ${match[0]} is not a spring; use motion.spatial.* or motion.effects.*`);
    const layers = topLevelLayers(text.replace(/!important/i, ""));
    if (layers.some((layer) => !/^(none|initial|inherit|unset|revert)$/i.test(layer) && !springEasing.test(layer))) {
      add(0, `${property.toLowerCase()} needs a motion.spatial.* or motion.effects.* easing in every layer`);
    }
  }
  return hits;
}

function cssValues(text: string, offset: number, hits: Hit[]): StyleValue[] {
  const values: StyleValue[] = [];
  let root: postcss.Root;
  try {
    root = postcss.parse(text);
  } catch (error) {
    if (!(error instanceof postcss.CssSyntaxError)) throw error;
    hits.push({ at: offset + (error.input?.offset ?? 0), message: "invalid CSS" });
    return [];
  }
  root.walkDecls(decl => {
    const start = offset + (decl.source?.start?.offset ?? 0) + decl.prop.length + (decl.raws.between?.length ?? 1);
    const duration = /^(transition|animation)-duration$/i.exec(decl.prop);
    const explicit = duration && decl.parent?.some(node => node.type === "decl" && node.prop === `${duration[1]}-timing-function`);
    const implicit = duration && !explicit && /var\(/.test(decl.value);
    values.push({ property: implicit ? duration[1]! : decl.prop, text: decl.value, start });
  });
  root.walkAtRules(/^(media|supports|container)$/i, rule => {
    values.push({ property: `@${rule.name}`, text: rule.params, start: offset + (rule.source?.start?.offset ?? 0) + rule.name.length + 1 + (rule.raws.afterName?.length ?? 0) });
  });
  return values;
}

type LiteralKind = "declarations" | "curve" | "colour" | "value";

function literalKind({ property, text }: StyleValue): LiteralKind {
  if ((property === "style" || property === "cssText") && text.includes(":")) return "declarations";
  if (motionProperty.test(property) || colourProperty.test(property) || property.startsWith("--")) return "value";
  const literal = text.trim().toLowerCase();
  if (namedColours.has(literal)) return "colour";
  if (/^(ease(-in|-out|-in-out)?|linear|step-start|step-end)$/.test(literal)) return "curve";
  return "value";
}

function cssPropertyName(scriptProperty: string): string {
  return scriptProperty.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

function scriptStyles(text: string, start: number, hits: Hit[], binding?: string): StyleValue[] {
  return scriptValues(text, start, hits, binding).flatMap(value => {
    switch (literalKind(value)) {
      case "declarations": return cssValues(value.text, value.start, hits);
      case "colour": return [{ ...value, property: "color" }];
      case "curve":
        hits.push({ at: value.start, message: `curve ${value.text.trim()} is not a spring; use motion.spatial.* or motion.effects.*` });
        return [];
      case "value": return [{ ...value, property: cssPropertyName(value.property) }];
    }
  });
}

function extract({ path, text }: SourceFile, hits: Hit[]): StyleValue[] {
  if (/\.css$/i.test(path)) return cssValues(text, 0, hits);
  if (/\.[cm]?[jt]sx?$/i.test(path)) return scriptStyles(text, 0, hits);
  const values: StyleValue[] = [];
  const markup = text.replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, (block: string, tag: string, body: string, at: number) => {
    const start = at + block.indexOf(">") + 1;
    values.push(...(tag.toLowerCase() === "style" ? cssValues(body, start, hits) : scriptStyles(body, start, hits)));
    return " ".repeat(block.length);
  });
  for (const match of markup.matchAll(/\s(:|v-bind:)?([\w-]+)\s*=\s*(["'])([\s\S]*?)\3/gi)) {
    const property = match[2]!;
    const value = match[4]!;
    const start = match.index + match[0].length - value.length - 1;
    if (property !== "style" && !dimension.test(property) && !colourProperty.test(property) && property !== "dur") continue;
    if (match[1]) values.push(...scriptStyles(value, start, hits, property));
    else if (property === "style") values.push(...cssValues(value, start, hits));
    else values.push({ property, text: value, start });
  }
  return values;
}

function checkValue({ property, text, start }: StyleValue, hits: Hit[], known: Set<string>) {
  for (const match of text.matchAll(customPropertyUse)) {
    if (!known.has(match[1]!)) hits.push({ at: start + match.index, message: `--${match[1]} is neither a token nor declared in the page` });
  }
  if (/^--motion-/.test(property)) hits.push({ at: start, message: `${property} cannot replace generated motion` });
  hits.push(...valueHits(text, start, property));
}

export function findHardCodedValues(files: readonly SourceFile[], tokenProperties: ReadonlySet<string>): string[] {
  const known = new Set(tokenProperties);
  const parsed = files.map(file => {
    const hits: Hit[] = [];
    const values = extract(file, hits);
    for (const { property } of values) if (property.startsWith("--")) known.add(property.slice(2));
    return { file, hits, values };
  });
  return parsed.flatMap(({ file, hits, values }) => {
    for (const value of values) checkValue(value, hits, known);
    return hits.sort((a, b) => a.at - b.at)
      .map(hit => `${file.path}:${file.text.slice(0, hit.at).split("\n").length}: ${hit.message}`);
  });
}
