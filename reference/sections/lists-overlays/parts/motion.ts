export function restartTransition(element: HTMLElement, from: () => void, to: () => void): void {
  element.classList.add("lo-jump");
  from();
  void element.offsetWidth;
  element.classList.remove("lo-jump");
  to();
}

export function moveFrom(element: HTMLElement, origin: DOMRect): void {
  const target = element.getBoundingClientRect();
  restartTransition(
    element,
    () => (element.style.translate = `${origin.left - target.left}px ${origin.top - target.top}px`),
    () => element.style.removeProperty("translate"),
  );
}
