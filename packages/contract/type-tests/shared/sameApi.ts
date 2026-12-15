// The type helpers the same-API programs share: `same-api`, `same-api-markdown`, and the type tests of
// `@gild-ui/react-native-markdown`, which compare a package's props with those of the React package.

export type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

// --- The exceptions -----------------------------------------------------------

export type Listener = `on${Capitalize<string>}`
/** What React has with no member of the same name in Vue. */
export type ReactOnly =
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'suppressContentEditableWarning'
  | 'suppressHydrationWarning'
  | 'defaultChecked'
  | 'defaultValue'
  | Listener
/** The members each engine types by its own sheet entries. */
export type EngineTyped = 'style' | 'slotProps'
/** The members that name an element, a component or the attributes of the native element. */
export type ElementTyped = 'as' | 'components' | 'inputComponent' | 'inputProps'

/**
 * The members `Web` takes from React's attributes of its element, as React types them: they are not
 * compared. A member of the same name that the component types itself (`color`) is its own prop.
 */
export type Inherited<Web, Attributes> = {
  [K in keyof Web & keyof Attributes]-?: Equal<Web[K], Attributes[K]> extends true ? K : never
}[keyof Web & keyof Attributes]

// --- The slots of a component that takes `slotProps` -----------------------------

export type SlotKeys<Props extends { slotProps?: object }> = keyof NonNullable<Props['slotProps']>
export type SlotAttributes<Props extends { slotProps?: Record<string, object | undefined> }> = {
  [S in keyof NonNullable<Props['slotProps']>]: Omit<
    NonNullable<NonNullable<Props['slotProps']>[S]>,
    'style'
  >
}
/** The attributes of the `root` slot other than its style. */
export type RootAttributes<Props extends { slotProps?: { root?: object } }> = Omit<
  NonNullable<NonNullable<Props['slotProps']>['root']>,
  'style'
>

/** `style` is an optional member. */
export type OptionalStyle<Props extends { style?: unknown }> = undefined extends Props['style']
  ? true
  : false
