import type { ReactNode } from 'react'
import { Flex } from '@gild-ui/react-native/Flex'
import { Paper } from '@gild-ui/react-native/Paper'
import { ScrollArea } from '@gild-ui/react-native/ScrollArea'
import { Typography } from '@gild-ui/react-native/Typography'

interface SectionProps {
  title: string
  /** One line under the title: what to try. */
  hint?: string
  children?: ReactNode
}

/** One example: a titled surface. */
export function Section({ title, hint, children }: Readonly<SectionProps>) {
  return (
    <Paper elevation={1} p={2} gap={2}>
      <Flex gap={0.5}>
        <Typography variant="h5">{title}</Typography>
        {hint === undefined ? null : (
          <Typography variant="body2" color="secondary">
            {hint}
          </Typography>
        )}
      </Flex>
      {children}
    </Paper>
  )
}

/** A wrapping row of examples. */
export function Row({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <Flex flexDirection="row" flexWrap="wrap" alignItems="center" gap={1}>
      {children}
    </Flex>
  )
}

/** A page of a tab: its sections, scrolled. */
export function Page({ label, children }: Readonly<{ label: string; children?: ReactNode }>) {
  return (
    <ScrollArea aria-label={label}>
      <Flex gap={2} p={2} pb={8}>
        {children}
      </Flex>
    </ScrollArea>
  )
}
