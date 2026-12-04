import { Fragment, type ReactNode } from 'react'
import { Linking } from 'react-native'
import type { Element, ElementContent } from 'hast'
import { Typography, type TypographyProps } from '@gild-ui/react-native/Typography'
import { Flex } from '@gild-ui/react-native/Flex'
import { useTheme } from '@gild-ui/react-native/useTheme'
import { View } from '@gild-ui/react-native/View'
import type { ThemeDefaults } from '@gild-ui/core/theme'
import {
  BOX,
  CODE,
  TEXT,
  alignOf,
  childrenOf,
  classesOf,
  elementsOf,
  isTask,
  safeUrl,
  textOf,
} from '../../../react-markdown/src/tree/elements'
import { CodeBlock } from '../CodeBlock'
import { MONO } from '../mono'
import { tokenOf } from '../syntax'
import { MarkdownImage } from './MarkdownImage'
import {
  LinkText,
  Quote,
  Struck,
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TokenText,
} from './parts'
import type { PreviewSlotProps } from './types'

// A phone draws text in a `Text` and everything else in a `View`, and a `Text` holds only text. So a
// block (a paragraph, a list, a table) is a `View` of its blocks, and the inline content of a block -
// text, emphasis, code, links - is one `Typography` with the others nested in it.

/** What drawing the tree needs besides the tree. */
export interface Context {
  slotProps: PreviewSlotProps
  /** The colour of a link: the theme's accent. */
  accent: ThemeDefaults['accentTextColor']
  /** The theme, for the sizes a phone reads as points. */
  theme: ReturnType<typeof useTheme>
}

const BULLET = '•'
const CHECKED = '☑'
const UNCHECKED = '☐'

const INLINE = new Set(['a', 'strong', 'em', 'code', 'del', 'br', 'sup', 'sub', 'span', 'input'])
const isBlock = (node: ElementContent): node is Element =>
  node.type === 'element' && !INLINE.has(node.tagName)
const isBlockText = (tag: string): tag is keyof typeof TEXT =>
  /^(?:h[1-6]|p)$/.test(tag) && Object.hasOwn(TEXT, tag)

// A phone cannot read two things the web's text props say in the theme's units: `gutterBottom` (half an
// em of margin) is the space token 1, and a line height is a multiple of the font size on the web but
// points on a phone (a unitless 1.5 is a line of one and a half points, and the lines of a text, and the
// rows of a list, would lie on one another).
export const phoneText = (
  props: {
    variant?: keyof Context['theme']['typography']
    lineHeight?: keyof Context['theme']['lineHeights']
  },
  theme: Context['theme']
): TypographyProps => {
  const { lineHeight: token, variant = 'body1' } = props
  const size = theme.fontSizes[theme.typography[variant].fontSize ?? 0]
  return {
    ...Object.fromEntries(
      Object.entries(props).filter(([name]) => name !== 'gutterBottom' && name !== 'lineHeight')
    ),
    ...('gutterBottom' in props && { mb: 1 }),
    ...(token && { lineHeight: Math.round(size * theme.lineHeights[token]) }),
  }
}

// The text of a table: the cells of a table are not paragraphs, and take no margin.
const CELL_TEXT = { variant: 'body1', color: 'secondary' } as const

// The rule between two blocks: the web's, with the one pixel a phone takes as a number.
const RULE = { my: BOX.hr.my, bg: BOX.hr.bg, width: BOX.hr.width, height: 1 } as const

// A line of the source is a space in the text, as it is on the web, and the line after a break starts at once.
const NEWLINE_START = /^\n/
const isBreak = (node?: ElementContent) => node?.type === 'element' && node.tagName === 'br'

/** A text node's text: a space for each line of the source, none at the start of a line after a break. */
function textAfter(value: string, previous?: ElementContent): string {
  const text = isBreak(previous) ? value.replace(NEWLINE_START, '') : value
  return text.replaceAll('\n', ' ')
}

/** The inline nodes of a block as the children of a text. */
function renderInlines(nodes: ElementContent[], context: Context): ReactNode[] {
  return nodes.map((node, index) =>
    node.type === 'text'
      ? textAfter(node.value, nodes[index - 1])
      : renderInline(node, index, context)
  )
}

function renderInline(node: ElementContent, key: number, context: Context): ReactNode {
  if (node.type !== 'element') return null
  const { slotProps } = context
  const inner = renderInlines(node.children, context)
  switch (node.tagName) {
    case 'strong':
    case 'em':
      return (
        <Typography key={key} {...TEXT[node.tagName]} {...slotProps[node.tagName]}>
          {inner}
        </Typography>
      )
    case 'code':
      return (
        <Typography
          key={key}
          {...CODE.inline}
          fontFamily={MONO}
          borderRadius="sm"
          {...slotProps.code}
        >
          {inner}
        </Typography>
      )
    case 'del':
      return (
        <Struck key={key} variant="inherit">
          {inner}
        </Struck>
      )
    case 'br':
      return '\n'
    case 'a': {
      const href = safeUrl(node.properties.href)
      return (
        <LinkText
          key={key}
          role="link"
          color={context.accent}
          variant="inherit"
          underline="hover"
          onClick={() => {
            if (href) void Linking.openURL(href).catch(() => undefined)
          }}
          {...slotProps.a}
        >
          {inner}
        </LinkText>
      )
    }
    case 'input':
      return (
        <Typography
          key={key}
          role="checkbox"
          aria-checked={Boolean(node.properties.checked)}
          aria-disabled
          aria-label="Task item"
          color="primary"
          variant="inherit"
          {...slotProps.input}
        >
          {node.properties.checked ? CHECKED : UNCHECKED}
        </Typography>
      )
    default:
      return <Fragment key={key}>{inner}</Fragment>
  }
}

/** The tokens highlight.js found in a block of code, each a text of its own colour. */
function renderTokens(nodes: ElementContent[]): ReactNode[] {
  // A token is known by its classes and its text, and by how many of the same came before it.
  const seen = new Map<string, number>()
  return nodes.map((node) => {
    if (node.type !== 'element') return node.type === 'text' ? node.value : null
    const classes = classesOf(node)
    const { color, italic, bold } = tokenOf(classes)
    const identity = `${classes.join(' ')}|${textOf(node)}`
    const before = seen.get(identity) ?? 0
    seen.set(identity, before + 1)
    return (
      <TokenText
        key={`${identity}|${before}`}
        variant="inherit"
        tone={color}
        italic={italic}
        bold={bold}
      >
        {renderTokens(node.children)}
      </TokenText>
    )
  })
}

function renderListItem(item: Element, marker: string, key: number, context: Context): ReactNode {
  const text = { ...phoneText(TEXT.li, context.theme), ...context.slotProps.li }
  return (
    <Flex key={key} flexDirection="row">
      {!isTask(item) && <Typography {...text}>{marker}</Typography>}
      <Flex flex={1}>{renderContent(item.children, context, text)}</Flex>
    </Flex>
  )
}

function renderBlock(node: Element, key: number, context: Context): ReactNode {
  const { slotProps } = context
  const { tagName, properties } = node
  if (isBlockText(tagName)) {
    return (
      <Fragment key={key}>
        {renderContent(node.children, context, {
          ...phoneText(TEXT[tagName], context.theme),
          ...slotProps[tagName],
        })}
      </Fragment>
    )
  }
  switch (tagName) {
    case 'ul':
    case 'ol': {
      const start = typeof properties.start === 'number' ? properties.start : 1
      return (
        <View key={key} {...BOX[tagName]} {...slotProps[tagName]}>
          {elementsOf(node, 'li').map((item, index) =>
            renderListItem(item, tagName === 'ul' ? BULLET : `${start + index}.`, index, context)
          )}
        </View>
      )
    }
    case 'blockquote':
      return (
        <Quote key={key} {...BOX.blockquote} {...slotProps.blockquote}>
          {renderContent(node.children, context, TEXT.p)}
        </Quote>
      )
    case 'pre':
      return (
        <CodeBlock key={key} {...slotProps.pre}>
          {renderTokens(elementsOf(node, 'code').flatMap((code) => code.children))}
        </CodeBlock>
      )
    case 'table':
      return (
        <TableContainer key={key} my={BOX.table.my}>
          <Table {...BOX.tableBody} {...slotProps.table}>
            {renderContent(childrenOf(node), context, TEXT.p)}
          </Table>
        </TableContainer>
      )
    case 'thead':
      return (
        <TableHead key={key} bg={BOX.thead.bg} {...slotProps.thead}>
          {renderContent(childrenOf(node), context, TEXT.p)}
        </TableHead>
      )
    case 'tbody':
      return (
        <View key={key} {...slotProps.tbody}>
          {renderContent(childrenOf(node), context, TEXT.p)}
        </View>
      )
    case 'tr':
      return (
        <TableRow key={key} {...slotProps.tr}>
          {renderContent(childrenOf(node), context, TEXT.p)}
        </TableRow>
      )
    case 'th':
    case 'td':
      return (
        <TableCell key={key} py={1} px={2} {...slotProps[tagName]}>
          {renderContent(node.children, context, {
            ...CELL_TEXT,
            ...(tagName === 'th' && { color: BOX.thead.color }),
            align: alignOf(node),
          })}
        </TableCell>
      )
    case 'hr':
      return <View key={key} {...RULE} {...slotProps.hr} />
    case 'img': {
      const src = safeUrl(properties.src)
      return src ? (
        <MarkdownImage key={key} src={src} alt={String(properties.alt ?? '')} {...slotProps.img} />
      ) : null
    }
    default:
      return <View key={key}>{renderContent(node.children, context, TEXT.p)}</View>
  }
}

/**
 * The content of a block: its inline nodes in one `Typography` with `text`'s props, and each block node
 * between them drawn as itself.
 */
export function renderContent(
  nodes: ElementContent[],
  context: Context,
  text: TypographyProps
): ReactNode[] {
  const parts: ReactNode[] = []
  let run: ElementContent[] = []
  const flush = () => {
    // Whitespace between two blocks is not content.
    if (run.some((node) => node.type !== 'text' || node.value.trim())) {
      parts.push(
        <Typography key={parts.length} {...text}>
          {renderInlines(run, context)}
        </Typography>
      )
    }
    run = []
  }
  for (const node of nodes) {
    if (isBlock(node)) {
      flush()
      parts.push(renderBlock(node, parts.length, context))
    } else run.push(node)
  }
  flush()
  return parts
}
