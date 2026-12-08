import type { ElementType } from 'react'
import { BaseImage } from './Image'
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

const kinds = new Map<unknown, keyof typeof hosts>(
  Object.entries(hosts).map(([kind, base]) => [base, kind as keyof typeof hosts])
)

/** The kind of host a base element is; `undefined` for anything that is not one. */
export const hostKindOf = (target: unknown): keyof typeof hosts | undefined => kinds.get(target)
