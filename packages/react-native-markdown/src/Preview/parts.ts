import type { ComponentProps, FunctionComponent } from 'react'
import { Image } from 'react-native'
import { styled } from '@gild-ui/react-native/styled'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import type { Token } from '../syntax'
import type { LinkUnderline } from './types'

// The elements of a document that `@gild-ui/react-native` has no component for yet: a link, a quote, an
// image and the parts of a table, drawn with the views of a phone and the theme's tokens, and the two
// texts a document has no web component for (a struck text, a token of code). When
// `@gild-ui/react-native` ships the component, `Preview` takes it from there and the part goes.

/** A link is underlined on a phone whatever its `underline` but `none`: there is no hover to show it on. */
export const LinkText = styled(Typography, {
  name: 'Link',
  shouldForwardProp: (prop: string) => prop !== 'underline',
})<{ underline?: LinkUnderline }>(({ underline }) => ({
  textDecorationLine: underline === 'none' ? 'none' : 'underline',
})) as FunctionComponent<ComponentProps<typeof Typography> & { underline?: LinkUnderline }>

/**
 * A view, with the props of `View`: `styled` types what it makes by the props of the web (its `style` too),
 * and a part takes the binding's `style`, as `View` does. Named here so the declarations of this file do
 * not name the engine's types.
 */
type ViewPart = FunctionComponent<ComponentProps<typeof View>>

export const Quote = styled(View, { name: 'Quote' })(({ theme }) => ({
  borderLeftWidth: 2,
  borderLeftColor: theme.border.primary,
})) as ViewPart

export const Struck = styled(Typography)({ textDecorationLine: 'line-through' })

/** The look of a token of code (see `syntax.ts`): a colour of the theme's `syntax`, and an emphasis. */
export const TokenText = styled(Typography, {
  shouldForwardProp: (prop: string) => !['tone', 'italic', 'bold'].includes(prop),
})<{ tone?: NonNullable<Token['color']>; italic?: boolean; bold?: boolean }>(
  ({ theme, tone, italic, bold }) => ({
    ...(tone && { color: theme.syntax?.[tone] }),
    ...(italic && { fontStyle: 'italic' }),
    ...(bold && { fontWeight: 'bold' }),
  })
)

export const TableContainer = styled(View, { name: 'TableContainer' })() as ViewPart
export const Table = styled(View, { name: 'Table' })({ overflow: 'hidden' }) as ViewPart
export const TableHead = styled(View, { name: 'TableHead' })() as ViewPart
export const TableRow = styled(View, { name: 'TableRow' })({ flexDirection: 'row' }) as ViewPart
export const TableCell = styled(View, { name: 'TableCell' })(({ theme }) => ({
  flex: 1,
  borderBottomWidth: 1,
  borderBottomColor: theme.border.light,
})) as ViewPart

export const ImageView: FunctionComponent<{
  source: { uri: string }
  alt: string
  ratio: number
}> = styled(Image, {
  name: 'Image',
  shouldForwardProp: (prop: string) => prop !== 'ratio',
})<{ ratio: number }>(({ ratio }) => ({ width: '100%', aspectRatio: ratio }))
