const keywords = new Set("as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while".split(" "));

function words(path: string): string[] {
  if (!/^[A-Za-z][A-Za-z0-9]*(?:[.-][A-Za-z0-9]+)*$/.test(path)) {
    throw new Error(`${path}: start with a letter and use alphanumeric words separated by dots or hyphens`);
  }
  return path
    .split(/[.-]/)
    .flatMap((segment) => segment.split(/(?=[A-Z])/))
    .map((word) => word.toLowerCase());
}

export function cssName(path: string): string {
  return words(path).join("-");
}

export function kotlinName(path: string): string {
  const name = words(path).map((word, i) => i === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)).join("");
  return keywords.has(name) ? `\`${name}\`` : name;
}

export function namesFor(paths: Iterable<string>, nameOf: (path: string) => string) {
  const owners = new Map<string, string>();
  function reserve(name: string, path: string) {
    const owner = owners.get(name);
    if (owner !== undefined) throw new Error(`${owner} and ${path} would both be named ${name}; rename one`);
    owners.set(name, path);
  }
  for (const path of paths) reserve(nameOf(path), path);
  return reserve;
}
