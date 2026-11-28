'use client'

import type { ComponentType } from 'react'
import type { SheetEntry } from '@umber-style/react'
import type { Theme } from '../../theme/themes'
import type { StyleFactory, StyleInput } from '../StyleFactory'
import type { StyleOverride } from '../overrides'
import { StyleSheet, withStyle } from '../styled'

type Entries = { styles: { root: SheetEntry } }

// The 2.2.0 call, on the engine's `withStyle`: the form (a `{ getStyles }` factory or an object) becomes a
// sheet of one entry, once, and the wrapper hands the component that one entry as `styles`.
export function withStyles<P extends object>(style: StyleInput) {
  const sheet = StyleSheet.create((theme) => ({
    root:
      typeof (style as StyleFactory).getStyles === 'function'
        ? (style as StyleFactory).getStyles(theme as Theme)
        : (style as Exclude<StyleInput, StyleFactory>),
  }))
  const withEntries = withStyle(sheet)
  return (WrappedComponent: ComponentType<P & { styles: StyleOverride }>) => {
    const WithStyles = ({ styles, ...props }: Entries) => (
      <WrappedComponent {...(props as unknown as P)} styles={styles.root} />
    )
    return withEntries(WithStyles) as unknown as ComponentType<P>
  }
}
