// @if ssr
import { items } from '../../data/items'

/**
 * The list page's data: what it shows of each item (vike-vue takes an object). It runs on the server, on each request. https://vike.dev/data
 */
export function data() {
  return { items: items.map(({ id, title, status }) => ({ id, title, status })) }
}
// @if ts

export type Data = ReturnType<typeof data>
// @endif
// @else
import { items } from '../../data/items'

/**
 * The list page's data: what it shows of each item (vike-vue takes an object). It runs at build time, as the page is
 * prerendered. https://vike.dev/data
 */
export function data() {
  return { items: items.map(({ id, title, status }) => ({ id, title, status })) }
}
// @if ts

export type Data = ReturnType<typeof data>
// @endif
// @endif
