import { m, p } from './storiesArgs'
import {
  linkUnderlineTokens,
  linkTargetTokens,
  linkRelTokens,
  textColorTokens,
  typographyVariantTokens,
} from './storiesOptions'

/** The controls the stories of `Link` show, on every platform. */
export const linkControls: string[] = [
  'children',
  'href',
  'underline',
  'variant',
  'color',
  'target',
  'rel',
  'm',
  'p',
]

/** The argTypes of `Link`'s stories, on every platform - each adds its own `children`. */
export const linkArgTypes = {
  href: {
    control: 'text',
    description: 'URL the link points to.',
    table: { category: 'Content' },
  },
  target: {
    control: { type: 'select' },
    options: linkTargetTokens,
    description:
      'Specifies where to open the linked URL. Setting `"_blank"` auto-injects `rel="noopener noreferrer"` unless `rel` is already provided.',
    table: { category: 'Content', defaultValue: { summary: '_self' } },
  },
  rel: {
    control: { type: 'select' },
    options: linkRelTokens,
    description:
      'Relationship between the document and the linked resource. Only values valid for `<a>` are listed; space-separate multiple values manually.',
    table: { category: 'Content' },
  },
  underline: {
    control: { type: 'inline-radio' },
    options: linkUnderlineTokens,
    description: 'Controls `text-decoration`. `"hover"` shows the underline only on pointer hover.',
    table: { category: 'Visual', defaultValue: { summary: 'always' } },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Semantic text color - resolves from `theme.text`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  variant: {
    control: { type: 'select' },
    options: typographyVariantTokens,
    description: 'Typographic scale. Inherits surrounding text size by default (`"inherit"`).',
    table: { category: 'Typography', defaultValue: { summary: 'inherit' } },
  },
  m,
  p,
} as const

/** The args of `Link`'s default story, on every platform. */
export const linkDefaultArgs = {
  href: '#',
  children: 'Visit the design system docs',
}
