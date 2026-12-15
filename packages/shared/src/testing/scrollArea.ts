import { vi } from 'vitest'

/**
 * Gives jsdom's boxes the sizes a browser would measure, for the tests of `ScrollArea` on each
 * platform: `content` long and `view` in view on both axes, with every track as long as the view.
 */
export function sizeScrollArea(content: number, view: number): void {
  for (const name of ['scrollHeight', 'scrollWidth'] as const) {
    vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(content)
  }
  for (const name of ['clientHeight', 'clientWidth'] as const) {
    vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(view)
  }
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 0,
    left: 0,
    right: view,
    height: view,
    width: view,
  } as DOMRect)
}
