import { h, type VNode, type VNodeChild } from 'vue'
import type { Element, RootContent } from 'hast'
import { find, html } from 'property-information'
import { StyleSheet } from '@gild-ui/vue'
import { Typography } from '@gild-ui/vue/Typography'
import { View } from '@gild-ui/vue/View'
import type { ThemeDefaults } from '@gild-ui/core/theme'
import {
  BOX,
  CODE,
  TEXT,
  alignOf,
  childrenOf,
  classesOf,
  isElement,
  isTask,
  languageOf,
  safeUrl,
} from '../../../react-markdown/src/tree/elements'
import { CodeBlock } from '../CodeBlock'
import type { PreviewSlotProps } from './types'
import {
  Image,
  Link,
  Quote,
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  checkbox,
} from './parts'

// A GFM task-list item carries its own checkbox, so it drops the list marker.
const taskItem = StyleSheet.create({ item: { listStyleType: 'none' } })

/** What drawing the tree needs besides the tree. */
export interface Context {
  slotProps: PreviewSlotProps
  /** The colour of a link: the theme's accent. */
  accent: ThemeDefaults['accentTextColor']
}

const isTextTag = (tag: string): tag is keyof typeof TEXT => Object.hasOwn(TEXT, tag)
const isHeading = (tag: string) => /^h[1-6]$/.test(tag)
const isBoxTag = (tag: string): tag is 'ul' | 'ol' => tag === 'ul' || tag === 'ol'

/** The attributes of an element of the tree, as the element takes them. */
function attributesOf(node: Element): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(node.properties).map(([name, value]) => {
      const info = find(html, name)
      return [info.attribute, Array.isArray(value) ? value.join(' ') : value]
    })
  )
}

function renderElement(node: Element, context: Context): VNode {
  const { slotProps } = context
  const { tagName, properties } = node
  const children = () => childrenOf(node).map((child) => renderNode(child, context))
  if (isTextTag(tagName)) {
    const as = isHeading(tagName) || tagName === 'p' ? undefined : tagName
    return h(
      Typography,
      {
        id: isHeading(tagName) ? properties.id : undefined,
        as,
        ...TEXT[tagName],
        ...(tagName === 'li' && isTask(node) ? { style: taskItem.item } : {}),
        ...slotProps[tagName],
      },
      children
    )
  }
  if (isBoxTag(tagName))
    return h(View, { as: tagName, ...BOX[tagName], ...slotProps[tagName] }, children)
  switch (tagName) {
    case 'a':
      return h(
        Link,
        {
          as: 'a',
          href: safeUrl(properties.href),
          underline: 'hover',
          color: context.accent,
          variant: 'inherit',
          ...slotProps.a,
        },
        children
      )
    case 'blockquote':
      return h(Quote, { as: 'blockquote', ...BOX.blockquote, ...slotProps.blockquote }, children)
    case 'input':
      return checkbox(Boolean(properties.checked), { mr: 1, ...slotProps.input })
    case 'code': {
      const isBlock = languageOf(node) !== undefined
      return h(
        Typography,
        {
          as: 'code',
          // Keep the `language-*` class on the element, as `Preview` of `@gild-ui/react-markdown` does.
          class: classesOf(node),
          ...CODE[isBlock ? 'block' : 'inline'],
          display: isBlock ? 'block' : 'inline',
          borderRadius: 'sm',
          ...slotProps.code,
        },
        children
      )
    }
    case 'pre':
      return h(CodeBlock, { ...slotProps.pre }, children)
    case 'table':
      return h(TableContainer, { my: BOX.table.my }, () =>
        h(Table, { ...BOX.tableBody, ...slotProps.table }, children)
      )
    case 'thead':
      return h(TableHead, { ...BOX.thead, ...slotProps.thead }, children)
    case 'tbody':
      return h('tbody', { ...slotProps.tbody }, children())
    case 'tr':
      return h(TableRow, { ...slotProps.tr }, children)
    case 'th':
      return h(
        TableCell,
        { as: 'th', scope: 'col', align: alignOf(node), ...slotProps.th },
        children
      )
    case 'td':
      return h(TableCell, { align: alignOf(node), ...slotProps.td }, children)
    case 'hr':
      return h(View, { as: 'hr', ...BOX.hr, ...slotProps.hr })
    case 'img':
      return h(Image, {
        src: safeUrl(properties.src),
        alt: properties.alt,
        maxWidth: '100%',
        ...slotProps.img,
      })
    default:
      return h(tagName, attributesOf(node), children())
  }
}

function renderNode(node: RootContent, context: Context): VNodeChild {
  if (node.type === 'text') return node.value
  return isElement(node) ? renderElement(node, context) : null
}

/** The nodes of a tree as Vue nodes. */
export const renderNodes = (nodes: RootContent[], context: Context): VNodeChild[] =>
  nodes.map((node) => renderNode(node, context))
