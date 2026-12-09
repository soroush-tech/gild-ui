// What a tag of the web is on a phone, for a hybrid package: the element a component written once
// renders when it is given `as="h2"` or `as="button"`. The names are neutral (`'text'`, not a
// component), so every framework's hybrid package maps them to its own platform views.

/** The kinds of element a phone has for the tags of the web. */
export type HybridHost = 'view' | 'text' | 'pressable' | 'image' | 'textInput' | 'scrollView'

/** The tags of a heading: a phone's screen reader is told so (`role="heading"`). */
export const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

/** The tags whose content is text: a text on a phone. */
export const TEXT_TAGS = [
  'p',
  'span',
  'label',
  'a',
  'strong',
  'em',
  'small',
  'code',
  'time',
  ...HEADING_TAGS,
] as const

const hosts: Readonly<Record<string, HybridHost>> = {
  ...Object.fromEntries(TEXT_TAGS.map((tag) => [tag, 'text'])),
  button: 'pressable',
  img: 'image',
  input: 'textInput',
  textarea: 'textInput',
}

/** The kind of element a tag is on a phone: any tag not named above is a view. */
export const hostOfTag = (tag: string): HybridHost => hosts[tag] ?? 'view'

/** Whether a tag is a heading. */
export const isHeadingTag = (tag: string): boolean =>
  (HEADING_TAGS as readonly string[]).includes(tag)

// The roles of the tags of a landmark or a list, which a phone's views have only when they are told.
const TAG_ROLES: Readonly<Record<string, string>> = {
  nav: 'navigation',
  ul: 'list',
  ol: 'list',
  li: 'listitem',
}

/** The role a phone's screen reader is told for a tag of a landmark or a list (`nav`, `ul`, `ol`, `li`); none for any other. */
export const roleOfTag = (tag: string): string | undefined => TAG_ROLES[tag]
