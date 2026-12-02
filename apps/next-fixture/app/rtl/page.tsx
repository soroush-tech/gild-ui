import { Direction } from '@gild-ui/react/Direction'
import { Typography } from '@gild-ui/react/Typography'
import { View } from '@gild-ui/react/View'
import { Counter } from '../Counter'

// A server component page of the direction the request asked for (`/rtl?dir=rtl`): the margin below
// is written once, with its side, and the page flips it. The area under `Direction` keeps its own
// direction, whatever the page has.
export default function RtlPage() {
  return (
    <View as="main" p={4}>
      <Typography variant="h3" data-testid="title">
        Server components
      </Typography>
      <View ml={4} p={2} data-testid="indented">
        <Typography data-testid="arabic">مرحبا بالعالم، هذا نص عربي</Typography>
      </View>
      <Direction dir="ltr">
        <View ml={4} p={2} data-testid="kept">
          <Typography>Kept left to right</Typography>
        </View>
      </Direction>
      <Counter />
    </View>
  )
}
