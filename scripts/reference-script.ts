import ts from "@typescript/typescript6";

export interface StyleValue {
  property: string;
  text: string;
  start: number;
}

export interface Hit {
  at: number;
  message: string;
}

function name(node: ts.Node): string {
  if (ts.isIdentifier(node) || ts.isStringLiteralLike(node)) return node.text;
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node)) return name(node.argumentExpression);
  return "";
}

function propertyOf(node: ts.Node): string {
  const parent = node.parent;
  if (ts.isPropertyAssignment(parent) && parent.initializer === node) return name(parent.name);
  if (ts.isBinaryExpression(parent) && parent.right === node) return name(parent.left);
  if (ts.isCallExpression(parent) && name(parent.expression) === "setProperty" && parent.arguments[1] === node) {
    return name(parent.arguments[0]!);
  }
  return "";
}

export function scriptValues(text: string, start: number, hits: Hit[], binding = ""): StyleValue[] {
  const source = ts.createSourceFile("page.ts", binding ? `(${text})` : text, ts.ScriptTarget.Latest, true);
  const values: StyleValue[] = [];
  function offset(node: ts.Node) {
    return start + node.getStart(source) - (binding ? 1 : 0);
  }
  function visit(node: ts.Node) {
    const property = propertyOf(node) || binding;
    if (ts.isObjectLiteralExpression(node)) {
      const keys = new Set(node.properties.flatMap(item => item.name ? [name(item.name)] : []));
      if (ts.isCallExpression(node.parent) && name(node.parent.expression) === "animate" && node.parent.arguments[1] === node && !keys.has("easing")) {
        hits.push({ at: offset(node), message: "animate needs an explicit spring easing" });
      }
      for (const kind of ["transition", "animation"]) {
        if ((keys.has(`${kind}Duration`) || keys.has(`${kind}-duration`)) && !keys.has(`${kind}TimingFunction`) && !keys.has(`${kind}-timing-function`)) {
          hits.push({ at: offset(node), message: `${kind} duration needs an explicit spring timing function` });
        }
      }
    }
    if (ts.isCallExpression(node)) {
      const method = name(node.expression);
      const time = node.arguments[1];
      if (time && /^(animate|setTimeout|setInterval)$/.test(method) && ts.isNumericLiteral(time)) {
        hits.push({ at: offset(time), message: `${method} with a literal delay; read a duration token` });
      }
      if (method === "setProperty" && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
        values.push({ property: node.arguments[0].text, text: "", start: offset(node) });
      }
    }
    if (ts.isNumericLiteral(node) && /^(duration|delay|endDelay)$/.test(property)) {
      hits.push({ at: offset(node), message: `${property} with a literal time; read a duration token` });
    }
    if (ts.isPropertyAssignment(node) && name(node.name).startsWith("--")) {
      values.push({ property: name(node.name), text: "", start: offset(node) });
    }
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node) || (property && ts.isNumericLiteral(node))) {
      const numeric = ts.isNumericLiteral(node);
      const literal = ts.isTemplateExpression(node)
        ? node.getText(source).slice(1, -1).replace(/\$\{[^}]*\}/g, match => "_".repeat(match.length))
        : node.text;
      values.push({ property, text: literal, start: offset(node) + (numeric ? 0 : 1) });
    }
    ts.forEachChild(node, visit);
  }
  ts.forEachChild(source, visit);
  return values;
}
