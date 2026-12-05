// @vitest-environment jsdom
// The markup of each component is the markup of `@gild-ui/react` for the same props: the same
// elements, attributes and classes (a class name is made from the CSS it holds, so equal classes are
// equal styles). Both are rendered on a server, `@gild-ui/react` with `react-dom/server` and this
// package with `vue/server-renderer`, and the two documents are compared as trees.
import { createElement, type ReactNode } from 'react'
import { renderToString as renderReact } from 'react-dom/server'
import { createSSRApp, h, type VNodeChild } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { baseTheme } from '@gild-ui/core/theme'
import { configure as configureReact } from '@gild-ui/react/engine'
import { ThemeProvider as ReactThemeProvider } from '@gild-ui/react/ThemeProvider'
import { Button as ReactButton } from '@gild-ui/react/Button'
import { Flex as ReactFlex } from '@gild-ui/react/Flex'
import { Modal as ReactModal } from '@gild-ui/react/Modal'
import { TextInput as ReactTextInput } from '@gild-ui/react/TextInput'
import { Typography as ReactTypography } from '@gild-ui/react/Typography'
import { View as ReactView } from '@gild-ui/react/View'
import { ThemeProvider } from './ThemeProvider'
import { Button } from './Button'
import { Flex } from './Flex'
import { Modal } from './Modal'
import { TextInput } from './TextInput'
import { Typography } from './Typography'
import { View } from './View'

configureReact({ serverTheme: baseTheme })

// A document as a string that does not depend on how it was written: comments dropped, attributes and
// classes sorted.
const normalized = (html: string): string => {
  const root = document.createElement('div')
  root.innerHTML = html
  const write = (node: Node): string => {
    if (node instanceof Text) return node.data
    if (!(node instanceof Element)) return ''
    const attributes = Array.from(node.attributes)
      .map(({ name, value }) =>
        name === 'class' ? `class="${value.split(/\s+/).sort().join(' ')}"` : `${name}="${value}"`
      )
      .sort()
      .join(' ')
    const children = Array.from(node.childNodes).map(write).join('')
    return `<${node.localName} ${attributes}>${children}</${node.localName}>`
  }
  return Array.from(root.childNodes).map(write).join('')
}

const web = (element: ReactNode) =>
  normalized(renderReact(createElement(ReactThemeProvider, { theme: baseTheme }, element)))

const vue = async (content: () => VNodeChild) =>
  normalized(
    await renderVue(createSSRApp({ render: () => h(ThemeProvider, { theme: baseTheme }, content) }))
  )

// The pairs of the same component with the same props: `props` for both, and the content as text.
// An attribute the props of a component do not name: spread, so that it is not an excess property.
const dataX = { 'data-x': '1' }

const cases: ReadonlyArray<{
  name: string
  web: () => ReactNode
  vue: () => VNodeChild
}> = [
  {
    name: 'View',
    web: () => createElement(ReactView, { m: 2, bg: 'paper', ...dataX }, 'content'),
    vue: () => h(View, { m: 2, bg: 'paper', 'data-x': '1' }, () => 'content'),
  },
  {
    name: 'View with a shorthand after its longhand, and before it',
    web: () =>
      createElement(
        ReactFlex,
        { mx: 1, m: 2 },
        createElement(ReactView, { m: 2, mx: 1 }, 'content')
      ),
    vue: () => h(Flex, { mx: 1, m: 2 }, () => h(View, { m: 2, mx: 1 }, () => 'content')),
  },
  {
    name: 'Flex',
    web: () => createElement(ReactFlex, { flexDirection: 'row', gap: 2, p: 1 }, 'content'),
    vue: () => h(Flex, { flexDirection: 'row', gap: 2, p: 1 }, () => 'content'),
  },
  {
    name: 'Typography',
    web: () =>
      createElement(
        ReactTypography,
        { variant: 'h2', color: 'primary', gutterBottom: true },
        'content'
      ),
    vue: () =>
      h(Typography, { variant: 'h2', color: 'primary', gutterBottom: true }, () => 'content'),
  },
  {
    name: 'Typography as',
    web: () =>
      createElement(ReactTypography, { as: 'span', noWrap: true, align: 'center' }, 'content'),
    vue: () => h(Typography, { as: 'span', noWrap: true, align: 'center' }, () => 'content'),
  },
  {
    name: 'Button',
    web: () => createElement(ReactButton, { 'aria-label': 'go' }, 'Go'),
    vue: () => h(Button, { 'aria-label': 'go' }, () => 'Go'),
  },
  {
    name: 'Button with style props',
    web: () =>
      createElement(ReactButton, { m: 3, width: '50%', fontWeight: 'normal', minWidth: 10 }, 'Go'),
    vue: () => h(Button, { m: 3, width: '50%', fontWeight: 'normal', minWidth: 10 }, () => 'Go'),
  },
  {
    name: 'Button outlined with icons',
    web: () =>
      createElement(
        ReactButton,
        {
          variant: 'outlined',
          color: 'secondary',
          size: 'lg',
          shape: 'pill',
          fullWidth: true,
          startIcon: 'a',
          endIcon: 'b',
        },
        'Go'
      ),
    vue: () =>
      h(
        Button,
        { variant: 'outlined', color: 'secondary', size: 'lg', shape: 'pill', fullWidth: true },
        { default: () => 'Go', startIcon: () => 'a', endIcon: () => 'b' }
      ),
  },
  {
    name: 'Button as a link',
    web: () => createElement(ReactButton, { variant: 'text', href: '/x', target: '_blank' }, 'Go'),
    vue: () => h(Button, { variant: 'text', href: '/x', target: '_blank' }, () => 'Go'),
  },
  {
    name: 'Button loading',
    web: () => createElement(ReactButton, { loading: true }, 'Go'),
    vue: () => h(Button, { loading: true }, () => 'Go'),
  },
  {
    name: 'Button loading at the start',
    web: () => createElement(ReactButton, { loading: true, loadingPosition: 'start' }, 'Go'),
    vue: () => h(Button, { loading: true, loadingPosition: 'start' }, () => 'Go'),
  },
  {
    name: 'TextInput',
    web: () => createElement(ReactTextInput, { placeholder: 'p', name: 'n', 'data-testid': 't' }),
    vue: () => h(TextInput, { placeholder: 'p', name: 'n', 'data-testid': 't' }),
  },
  {
    name: 'TextInput outlined with a value',
    web: () =>
      createElement(ReactTextInput, {
        variant: 'outlined',
        value: 'v',
        readOnly: true,
        error: true,
        fullWidth: true,
        required: true,
        size: 'sm',
        id: 'i',
      }),
    vue: () =>
      h(TextInput, {
        variant: 'outlined',
        value: 'v',
        readOnly: true,
        error: true,
        fullWidth: true,
        required: true,
        size: 'sm',
        id: 'i',
      }),
  },
  {
    name: 'TextInput multiline',
    web: () => createElement(ReactTextInput, { rows: 3, value: 'v', disabled: true }),
    vue: () => h(TextInput, { rows: 3, value: 'v', disabled: true }),
  },
  {
    name: 'Modal',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        children: createElement('p', null, 'content'),
      }),
    vue: () => h(Modal, { isOpen: true, shouldUsePortal: false }, () => h('p', 'content')),
  },
  {
    name: 'Modal without a backdrop, scrolling the body',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        hasBackdrop: false,
        scroll: 'body',
        children: createElement('p', null, 'content'),
      }),
    vue: () =>
      h(Modal, { isOpen: true, shouldUsePortal: false, hasBackdrop: false, scroll: 'body' }, () =>
        h('p', 'content')
      ),
  },
  {
    name: 'Modal with a class and attributes on its root',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        className: 'mine',
        'data-mark': 'm',
        'aria-description': 'd',
        children: createElement('p', null, 'content'),
      } as Parameters<typeof ReactModal>[0]),
    vue: () =>
      h(
        Modal,
        {
          isOpen: true,
          shouldUsePortal: false,
          class: 'mine',
          'data-mark': 'm',
          'aria-description': 'd',
        },
        () => h('p', 'content')
      ),
  },
]

describe('the markup of @gild-ui/react', () => {
  it.each(cases)('$name', async ({ web: webCase, vue: vueCase }) => {
    expect(await vue(vueCase)).toBe(web(webCase()))
  })
})
