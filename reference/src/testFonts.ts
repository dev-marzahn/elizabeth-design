const loadedFonts = Object.assign(new EventTarget(), { ready: Promise.resolve() });

Object.defineProperty(document, "fonts", { value: loadedFonts });
