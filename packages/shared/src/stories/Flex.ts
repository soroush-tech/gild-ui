import { gap, maxHeight, maxWidth, minHeight, minWidth } from './storiesArgs'
import {
  flexAlignContentTokens,
  flexAlignItemsTokens,
  flexDirectionTokens,
  flexJustifyContentTokens,
  flexWrapTokens,
} from './storiesOptions'

/** The docs parameter of `Flex`'s stories, on every platform. */
export const flexDocs = {
  description: {
    component:
      'Extends [`View`](../View). Renders as a `<div>` with `display: flex` and `flex-direction: column` by default. All `View` props are inherited.',
  },
}

/** The controls the stories of `Flex` show, on every platform. */
export const flexControls: string[] = [
  'flexDirection',
  'justifyContent',
  'alignItems',
  'flexWrap',
  'alignContent',
  'gap',
  'p',
  'm',
  'width',
  'height',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'border',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
  'opacity',
  'bg',
  'position',
]

/** The argTypes of `Flex`'s stories, on every platform - each adds its own `children`. */
export const flexArgTypes = {
  alignContent: {
    control: { type: 'select' },
    options: flexAlignContentTokens,
    description: "How wrapped lines share the cross axis's free space - only with `flexWrap`.",
    table: { category: 'Layout', defaultValue: { summary: 'normal' } },
  },
  flexDirection: {
    control: { type: 'select' },
    options: flexDirectionTokens,
    description: 'CSS flex-direction.',
    table: {
      category: 'Layout',
      type: { summary: 'string' },
      defaultValue: { summary: 'column' },
    },
  },
  justifyContent: {
    control: { type: 'select' },
    options: flexJustifyContentTokens,
    description: 'CSS justify-content.',
    table: { category: 'Layout', type: { summary: 'string' } },
  },
  alignItems: {
    control: { type: 'select' },
    options: flexAlignItemsTokens,
    description: 'CSS align-items.',
    table: { category: 'Layout', type: { summary: 'string' } },
  },
  flexWrap: {
    control: { type: 'select' },
    options: flexWrapTokens,
    description: 'CSS flex-wrap.',
    table: {
      category: 'Layout',
      type: { summary: 'string' },
      defaultValue: { summary: 'nowrap' },
    },
  },
  gap,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
} as const

/** The args of `Flex`'s stories that set more than a direction, on every platform. */
export const flexStoryArgs = {
  justifyCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100px',
    bg: 'secondary',
    borderRadius: 'sm',
  },
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    p: 2,
    bg: 'secondary',
    borderRadius: 'sm',
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', height: 'auto' },
} as const
