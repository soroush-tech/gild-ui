import { styled } from '@gild-ui/react'
import { animation, keyframes, transition } from '@gild-ui/react/motion'
import { Typography } from '@gild-ui/react/Typography'
import { View } from '@gild-ui/react/View'
import { InView } from '../InView'

// A server component page that animates through `@gild-ui/react/motion`: `keyframes`, `animation()` and
// `transition()` are plain style objects, so the page and its CSS are in the first HTML. The hook of the
// same entry is used by a client component, `InView`.
const rise = keyframes(
  { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
  { label: 'rise' }
)

const Rising = styled(View)({
  ...animation({ keyframes: rise, duration: 300, easing: 'ease-out', fill: 'both' }),
  ...transition({ property: 'transform', duration: 150 }),
})

export default function MotionPage() {
  return (
    <View as="main" p={4}>
      <Typography variant="h3" data-testid="motion-title">
        Motion
      </Typography>
      <Rising p={3} data-testid="rising">
        <Typography>Rises into place.</Typography>
      </Rising>
      <InView />
    </View>
  )
}
