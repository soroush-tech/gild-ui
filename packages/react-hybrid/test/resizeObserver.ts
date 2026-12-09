// jsdom lays nothing out and has no `ResizeObserver`: this one records what it observes, and `resize`
// gives an element a size and calls the observers of it, as a browser does when the element changes size.

type Callback = () => void
const observers = new Map<Element, Set<Callback>>()

class TestResizeObserver {
  readonly #callback: Callback
  readonly #elements = new Set<Element>()
  constructor(callback: Callback) {
    this.#callback = callback
  }
  observe(element: Element) {
    this.#elements.add(element)
    observers.set(element, (observers.get(element) ?? new Set()).add(this.#callback))
  }
  unobserve(element: Element) {
    observers.get(element)?.delete(this.#callback)
    this.#elements.delete(element)
  }
  disconnect() {
    for (const element of this.#elements) observers.get(element)?.delete(this.#callback)
    this.#elements.clear()
  }
}

/** Puts the stand-in on the window, for the whole run. */
export const installResizeObserver = () => {
  globalThis.ResizeObserver = TestResizeObserver as unknown as typeof ResizeObserver
}

/** Gives `element` a size, then calls each observer of it. */
export const resize = (
  element: HTMLElement,
  { width, height }: { width: number; height: number }
) => {
  Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width })
  Object.defineProperty(element, 'offsetHeight', { configurable: true, value: height })
  for (const callback of observers.get(element) ?? []) callback()
}

/** How many observers watch `element`. */
export const observersOf = (element: Element) => observers.get(element)?.size ?? 0
