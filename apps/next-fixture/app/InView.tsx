'use client'

import { useRef } from 'react'
import { useInView } from '@gild-ui/react/motion'
import { Typography } from '@gild-ui/react/Typography'
import { View } from '@gild-ui/react/View'

/** A client component that uses a hook of `@gild-ui/react/motion`: it says whether it is in view. */
export function InView() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref)
  return (
    <View ref={ref} p={3} data-testid="in-view">
      <Typography>{isInView ? 'In view' : 'Not in view'}</Typography>
    </View>
  )
}
