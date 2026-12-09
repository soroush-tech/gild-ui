/**
 * The prefix of everything Gild UI writes: the classes (`gild-<hash>`), the theme's CSS variables
 * (`--gild-palette-primary-main`) and the style elements (`<style data-style="gild">`). It is fixed,
 * the same in every app and in the React and Vue packages: every cache starts with it - `gild`, or
 * `gild-<key>` for a cache an app made with a key of its own.
 */
export const PREFIX = 'gild'

/** Throws when `cache` writes a prefix that does not start with {@link PREFIX}: a cache Gild UI did not make. */
export const assertPrefix = (cache: object): void => {
  const { key } = cache as { key?: unknown }
  if (key === PREFIX || (typeof key === 'string' && key.startsWith(`${PREFIX}-`))) return
  throw new TypeError(
    `[gild-ui] The cache given to configure has the key ${JSON.stringify(key)}: everything Gild UI writes starts with "${PREFIX}". Make the cache with createCache of the engine entry, which adds it.`
  )
}
