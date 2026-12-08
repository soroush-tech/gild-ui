import { bg, m, opacity, p } from './storiesArgs'
import {
  alignTokens,
  asTokens,
  fontFamilyTokens,
  fontSizeIndices,
  fontStyleTokens,
  fontWeightTokens,
  letterSpacingTokens,
  lineHeightTokens,
  textColorTokens,
  typographyVariantTokens,
} from './storiesOptions'

/**
 * The controls the stories of `Typography` show, on every platform: only the Typography-specific
 * and key styled-system props - without the list, Storybook lists every attribute of the element.
 */
export const typographyControls: string[] = [
  'children',
  'variant',
  'align',
  'gutterBottom',
  'noWrap',
  'as',
  'color',
  'bg',
  'opacity',
  'm',
  'p',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'lineHeight',
  'letterSpacing',
]

/** The argTypes of `Typography`'s stories, on every platform - each adds its own `children`. */
export const typographyArgTypes = {
  variant: {
    control: { type: 'select' },
    options: typographyVariantTokens,
    description: 'Sets typographic scale and maps to a semantic HTML element via variantMapping.',
    table: { category: 'Typography', defaultValue: { summary: 'body1' } },
  },
  align: {
    control: { type: 'inline-radio' },
    options: alignTokens,
    description: 'CSS text-align.',
    table: { category: 'Layout' },
  },
  gutterBottom: {
    control: 'boolean',
    description: 'Adds margin-bottom: 0.5em beneath the element.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  noWrap: {
    control: 'boolean',
    description: 'Clips overflow text with an ellipsis (white-space: nowrap).',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  as: {
    control: { type: 'select' },
    options: asTokens,
    description: 'Overrides the HTML element chosen by variant.',
    table: { category: 'Layout' },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Semantic text color - resolves from theme.text.',
    table: { category: 'Visual' },
  },
  bg,
  opacity,
  m,
  p,
  fontFamily: {
    control: { type: 'inline-radio' },
    options: fontFamilyTokens,
    description: 'Theme font token (theme.fonts).',
    table: { category: 'Typography' },
  },
  fontSize: {
    control: { type: 'select' },
    options: fontSizeIndices,
    description:
      'theme.fontSizes index - 0=12px · 1=14px · 2=16px · 3=20px · 4=24px · 5=32px · 6=48px',
    table: { category: 'Typography' },
  },
  fontWeight: {
    control: { type: 'select' },
    options: fontWeightTokens,
    description: 'Theme font-weight keyword (theme.fontWeights).',
    table: { category: 'Typography' },
  },
  fontStyle: {
    control: { type: 'inline-radio' },
    options: fontStyleTokens,
    description: 'CSS font-style.',
    table: { category: 'Typography' },
  },
  lineHeight: {
    control: { type: 'select' },
    options: lineHeightTokens,
    description:
      'theme.lineHeights key - none=1 · tight=1.2 · snug=1.35 · base=1.5 · relaxed=1.625 · loose=2',
    table: { category: 'Typography' },
  },
  letterSpacing: {
    control: { type: 'select' },
    options: letterSpacingTokens,
    description: 'theme.letterSpacings key.',
    table: { category: 'Typography' },
  },
} as const

/** The args of `Typography`'s default story, on every platform. */
export const typographyDefaultArgs = {
  variant: 'body1',
  children: 'Great products are built through clarity, consistency, and attention to detail.',
} as const
