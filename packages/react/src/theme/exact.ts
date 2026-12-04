import type { Register } from '@gild-ui/core/theme'

/**
 * Once themes are registered, `T` may have no key the registered themes lack, at any depth: each
 * extra key is typed `never`, so the error names it. `components` is the one shared value, which
 * `defineThemes` already checked.
 */
export type Exact<T, Shape> = keyof Register extends never ? unknown : Same<T, Shape>
type Same<T, Shape> = T extends
  | readonly unknown[]
  | ((...args: never[]) => unknown)
  | string
  | number
  | boolean
  | null
  | undefined
  ? T
  : {
      [K in keyof T]: K extends 'components'
        ? T[K]
        : K extends keyof Shape
          ? Same<T[K], NonNullable<Shape[K]>>
          : never
    }
