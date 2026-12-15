/** The sources of an image: its own, its candidates, and the one tried when they fail. */
export interface ImageSourceSet {
  src?: string
  srcSet?: string
  fallback?: string
}

/** Whether `next` names other sources than `prev`: an image given new sources starts over. */
export const haveSourcesChanged = (prev: ImageSourceSet, next: ImageSourceSet) =>
  prev.src !== next.src || prev.srcSet !== next.srcSet || prev.fallback !== next.fallback
