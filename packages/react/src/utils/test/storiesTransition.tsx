/* eslint-disable react-refresh/only-export-components -- shared story scaffolding, not an HMR'd component module */
import { useState, type ReactNode } from 'react'
import { Button } from '#src/Button'
import { Flex } from '@gild-ui/react-core/Flex'

/** A button that shows and hides what `children` draws, so a transition can be tried by hand. */
export function TransitionToggle({
  children,
}: Readonly<{ children: (isShown: boolean) => ReactNode }>) {
  const [isShown, setIsShown] = useState(false)
  return (
    <Flex gap={2} alignItems="flex-start">
      <Button size="sm" variant="outlined" onClick={() => setIsShown((current) => !current)}>
        {isShown ? 'Hide' : 'Show'}
      </Button>
      {children(isShown)}
    </Flex>
  )
}

export { transitionArgTypes, transitionControls } from '@gild-ui/shared/stories/storiesTransition'
