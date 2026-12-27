import { transition } from '@umber-style/motion'
import { h, type VNode } from 'vue'
import { styled } from '@gild-ui/vue'
import { Typography } from '@gild-ui/vue/Typography'
import { View } from '@gild-ui/vue/View'
import { background, border, layout, position, space, system } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { themeDefault } from '@gild-ui/core/theme'

// The elements of a document that `@gild-ui/vue` has no component for yet: a link, a quote, an image,
// the checkbox of a task and the parts of a table. Each draws the markup of its component in
// `@gild-ui/react`, with the theme's tokens; when `@gild-ui/vue` ships the component, `Preview` takes
// it from there and the part goes.

export type LinkUnderline = 'always' | 'hover' | 'none'

const underlineStyles = {
  always: { textDecoration: 'underline' },
  none: { textDecoration: 'none' },
  hover: {
    textDecoration: 'none',
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '1px',
      background: 'currentColor',
      transform: 'scaleX(0)',
      transformOrigin: 'right',
      ...transition({ property: 'transform', duration: 200, easing: 'ease' }),
    },
    '&:hover::after': { transform: 'scaleX(1)', transformOrigin: 'left' },
  },
} satisfies Record<LinkUnderline, object>

export const Link = styled(Typography, { name: 'Link', label: 'Link' })<{
  underline?: LinkUnderline
}>(
  ({ underline = 'always' }) => underlineStyles[underline],
  ({ theme }) => ({
    '&:hover': { color: theme.palette[themeDefault(theme, 'color', 'primary')].main },
    '&:focus-visible': {
      outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
      outlineOffset: '4px',
      borderRadius: theme.radii.sm,
    },
  })
)

export const Quote = styled(View, { name: 'Quote', label: 'Quote' })(({ theme }) => ({
  borderLeft: `2px solid ${theme.border.primary}`,
}))

const imageSystem = system({
  objectFit: { property: 'objectFit' },
  objectPosition: { property: 'objectPosition' },
  borderRadius: { property: 'borderRadius', scale: 'radii' },
})

export const Image = styled('img', {
  name: 'Image',
  label: 'image',
  shouldForwardProp: createShouldForwardProp([
    ...props,
    'fallback',
    'objectFit',
    'objectPosition',
    'borderRadius',
  ]),
  systemProps: [layout, space, background, position, imageSystem],
})()

const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
})

export const TableContainer = styled(View, { name: 'TableContainer', label: 'TableContainer' })({
  width: '100%',
  overflowX: 'auto',
})

export const Table = styled('table', {
  name: 'Table',
  label: 'Table',
  shouldForwardProp: createShouldForwardProp([...props]),
  systemProps: [space, layout, colorSystem, border],
})({ width: '100%', borderCollapse: 'separate', borderSpacing: 0, overflow: 'hidden' })

export const TableHead = styled('thead', {
  name: 'TableHead',
  label: 'TableHead',
  shouldForwardProp: createShouldForwardProp([...props]),
  systemProps: [colorSystem],
})()

export const TableRow = styled('tr', {
  name: 'TableRow',
  label: 'TableRow',
  shouldForwardProp: createShouldForwardProp([...props]),
  systemProps: [space, border, colorSystem],
})(({ theme }) => ({
  '&:hover': {
    backgroundColor: theme.palette[themeDefault(theme, 'color', 'primary')].light,
    color: theme.palette[themeDefault(theme, 'color', 'primary')].contrastText,
  },
}))

export const TableCell = styled('td', {
  name: 'TableCell',
  label: 'TableCell',
  shouldForwardProp: createShouldForwardProp([...props, 'align']),
  systemProps: [space, colorSystem, border],
})<{ align?: string }>(({ theme, align = 'inherit' }) => {
  const size = theme.sizes[themeDefault(theme, 'size', 'md')]
  return {
    padding: `${theme.space[size.paddingTop]} ${theme.space[size.paddingRight]} ${theme.space[size.paddingBottom]} ${theme.space[size.paddingLeft]}`,
    fontSize: theme.fontSizes[size.fontSize],
    textAlign: align,
    borderBottom: `1px solid ${theme.border.light}`,
  }
})

const Checkbox = styled('label', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: createShouldForwardProp([...props]),
  systemProps: [space],
})(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'middle',
  fontSize: '1.25em',
  // As the web's Checkbox in `primary`: unchecked in the controls' track, checked in the palette pair.
  '& .cb-unchecked': { color: theme.control.track },
  '& .cb-checked, & .cb-indeterminate': { color: theme.palette.primary.main },
  '& .cb-checked .cb-mark': { stroke: theme.palette.primary.contrastText },
  '& .cb-indeterminate .cb-mark': { fill: theme.palette.primary.contrastText },
}))

const CheckboxInput = styled('input', { name: 'Checkbox', slot: 'input', label: 'CheckboxInput' })({
  position: 'absolute',
  opacity: 0,
  width: 0,
  height: 0,
})

// The three marks sit in the same place and the state of the input shows one of them.
const CheckboxIcon = styled('span', { name: 'Checkbox', slot: 'icon', label: 'CheckboxIcon' })({
  display: 'inline-flex',
  '& .cb-checked, & .cb-indeterminate': { display: 'none' },
  'input:checked + &': {
    '& .cb-unchecked': { display: 'none' },
    '& .cb-checked': { display: 'inline-flex' },
  },
})

const mark = (className: string, svg: Record<string, string>, ...shapes: VNode[]) =>
  h(
    'span',
    { class: className },
    h(
      'svg',
      { viewBox: '0 0 18 18', width: '1em', height: '1em', ...svg, 'aria-hidden': 'true' },
      shapes
    )
  )

/** The read-only checkbox of a task of a task list. */
export const checkbox = (checked: boolean, attributes: Record<string, unknown>) =>
  h(Checkbox, { ...attributes }, () => [
    h(CheckboxInput, { type: 'checkbox', disabled: true, 'aria-label': 'Task item', checked }),
    h(CheckboxIcon, null, () => [
      mark(
        'cb-unchecked',
        { fill: 'none' },
        h('rect', {
          x: '1.5',
          y: '1.5',
          width: '15',
          height: '15',
          rx: '2.5',
          stroke: 'currentColor',
          'stroke-width': '1.5',
        })
      ),
      mark(
        'cb-checked',
        {},
        h('rect', { width: '18', height: '18', rx: '3', fill: 'currentColor' }),
        h('path', {
          class: 'cb-mark',
          d: 'M4.5 9L7.5 12L13.5 6',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          fill: 'none',
        })
      ),
      mark(
        'cb-indeterminate',
        {},
        h('rect', { width: '18', height: '18', rx: '3', fill: 'currentColor' }),
        h('rect', { class: 'cb-mark', x: '4.5', y: '8.1', width: '9', height: '1.8', rx: '0.9' })
      ),
    ]),
  ])
