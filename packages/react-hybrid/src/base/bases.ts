import type { ElementType } from 'react'
import { BaseHeading } from './Heading'
import { BaseImage } from './Image'
import { BaseInline } from './Inline'
import { BasePressable } from './Pressable'
import { BaseScrollView } from './ScrollView'
import { BaseText } from './Text'
import { BaseTextInput } from './TextInput'
import { BaseView } from './View'

/** The base element of each kind of host, on this platform (the bundler picks each file's twin). */
export const hosts = {
  view: BaseView,
  text: BaseText,
  pressable: BasePressable,
  image: BaseImage,
  textInput: BaseTextInput,
  scrollView: BaseScrollView,
} as const satisfies Record<string, ElementType>

// A box in a line of text is a view of its own tag (a `span` on the web; the view itself on a phone), and
// so is a heading that holds a button (an `h3` on the web; a view with the role of a heading on a phone).
const kinds = new Map<unknown, keyof typeof hosts>([
  ...Object.entries(hosts).map(([kind, base]) => [base, kind as keyof typeof hosts] as const),
  [BaseInline, 'view'],
  [BaseHeading, 'view'],
])

/** The kind of host a base element is; `undefined` for anything that is not one. */
export const hostKindOf = (target: unknown): keyof typeof hosts | undefined => kinds.get(target)
