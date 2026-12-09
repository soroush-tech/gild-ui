import type { UseGridTracks } from './types'

/** The tracks of a grid on the web: its items as they are, which CSS grid lays out. */
export const useGridTracks: UseGridTracks = (_props, children) => ({ content: children })
