import { type ReactNode } from 'react'
import { ScrollView } from 'react-native'
import { styled } from '@umber-style/react-native'
import type { SlotProps } from '@gild-ui/react-native'
import { Typography } from '@gild-ui/react-native/Typography'
import { View, type ViewProps } from '@gild-ui/react-native/View'
import { MONO } from '../mono'
import { mergeOverrides } from '../props'
import { themeStyles } from '../styled'
import type { CodeBlockSlot } from '../themeTypes'
import '../themeTypes'

// The surface: terminal background, the theme's border, and the room the code takes.
const CodeSurface = styled(View)(themeStyles('CodeBlock', 'surface'))

const CodeBlockRoot = styled(View)(themeStyles('CodeBlock'))

// The code's text: the colour of plain code and the monospace font. It is a `Typography`, so the tokens
// inside it, which are too, take no colour but their own.
const CodeText = styled(Typography)(({ theme }) => ({
  color: theme.syntax?.base,
  fontFamily: MONO,
}))

export interface CodeBlockProps extends ViewProps {
  children: ReactNode
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CodeBlockSlot>
}

/**
 * Fenced-code block: a surface that scrolls sideways, with the code in the platform's monospace font and
 * the colours of the theme's `syntax`. A phone has no clipboard in React Native itself, so there is no copy
 * button.
 */
export function CodeBlock({ children, slotProps, style, ...rest }: Readonly<CodeBlockProps>) {
  return (
    <CodeBlockRoot my={2} {...rest} {...mergeOverrides(slotProps?.root, { style })}>
      <CodeSurface
        {...mergeOverrides(slotProps?.surface)}
        bg="terminal"
        p={3}
        borderRadius="md"
        borderColor="light"
        borderWidth="thin"
        maxWidth="100%"
      >
        <ScrollView horizontal>
          <CodeText variant="body1">{children}</CodeText>
        </ScrollView>
      </CodeSurface>
    </CodeBlockRoot>
  )
}
