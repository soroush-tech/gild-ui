'use client'

import { transition } from '@umber-style/motion'
import { useRef, type ReactNode } from 'react'
import { styled, type SlotProps } from '@gild-ui/react'
import { View, type ViewProps } from '@gild-ui/react/View'
import { Button } from '@gild-ui/react/Button'
import { Icon } from '@gild-ui/react/Icon'
import { useCopyToClipboard } from '@gild-ui/hooks/useCopyToClipboard'
import { mergeOverrides } from '../utils/mergeOverrides'
import type { CodeBlockSlot } from '../themeTypes'
import { syntaxStyles } from '@gild-ui/shared/markdown/codeBlockSyntax'

// The horizontally scrollable surface: terminal background + token theming.
const CodeSurface = styled(View, {
  name: 'CodeBlock',
  slot: 'surface',
  label: 'CodeSurface',
})<ViewProps>(syntaxStyles)

// A single-column grid whose track is `minmax(0, 1fr)`: without the `0` minimum the
// track adopts the code's min-content width and the surface refuses to shrink inside a
// flex ancestor, overflowing the page. The `0` lets the surface shrink so its own
// `overflow: auto` engages and the block scrolls instead of stretching the layout.
// It also owns the reveal of the copy control (hidden until hover/focus).
const Wrapper = styled(View, { name: 'CodeBlock', label: 'CodeBlock' })({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  '& .code-copy': {
    opacity: 0,
    ...transition({ property: 'opacity', duration: 120, easing: 'ease' }),
  },
  '&:hover .code-copy, &:focus-within .code-copy': { opacity: 1 },
  '@media (hover: none)': { '& .code-copy': { opacity: 1 } },
})

export interface CodeBlockProps extends ViewProps {
  children: ReactNode
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CodeBlockSlot>
}

/**
 * Fenced-code block: a horizontally scrollable, syntax-highlighted surface with a
 * copy-to-clipboard button that sticks to the top-right while the block is in view.
 */
export function CodeBlock({
  children,
  slotProps,
  style,
  className,
  ...rest
}: Readonly<CodeBlockProps>) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const { copied, copy } = useCopyToClipboard()

  const handleCopy = () => {
    // The button lives outside the surface, so the surface's textContent is the code
    // alone. Drop the fence's trailing newline(s) so the clipboard gets clean text.
    const raw = surfaceRef.current!.textContent!
    let end = raw.length
    while (end > 0 && raw[end - 1] === '\n') end--
    const text = raw.slice(0, end)
    if (text) copy(text)
  }

  return (
    <Wrapper
      my={2}
      position="relative"
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <View
        position="absolute"
        top="8px"
        right="8px"
        zIndex={1}
        bg="paper"
        borderRadius="sm"
        className="code-copy"
      >
        <Button
          type="button"
          variant="outlined"
          color="default"
          size="sm"
          borderRadius="sm"
          onClick={handleCopy}
          aria-label={copied ? 'Copied' : 'Copy code'}
        >
          <Icon
            name={copied ? 'check' : 'content_copy'}
            color={copied ? 'success' : 'primary'}
            size="1.1rem"
          />
        </Button>
      </View>
      <CodeSurface
        {...slotProps?.surface}
        as="pre"
        // Focusable so keyboard users can scroll overflowing lines with the arrow keys.
        tabIndex={0}
        ref={surfaceRef}
        bg="terminal"
        p={3}
        borderRadius="md"
        borderColor="light"
        borderWidth="thin"
        maxWidth="100%"
        overflow="auto"
      >
        {children}
      </CodeSurface>
    </Wrapper>
  )
}
