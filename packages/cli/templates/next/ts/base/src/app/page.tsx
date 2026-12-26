import { Button } from '@gild-ui/react/Button'
import { Flex } from '@gild-ui/react/Flex'
import { Typography } from '@gild-ui/react/Typography'
import { Counter } from './Counter'

/** The home page, a server component: the counter is a client component it renders. */
export default function Page() {
  return (
    <Flex gap={2} alignItems="flex-start">
      <Typography variant="h2">__TITLE__</Typography>
      <Typography color="secondary">
        A Next.js app on Gild UI. Edit src/app/page.tsx, and make the themes your own in
        src/theme/themes.ts.
      </Typography>
      <Counter />
      <Flex flexDirection="row" gap={1}>
        <Button href="https://gild-ui.soroush.design">Components</Button>
        <Button href="https://nextjs.org" variant="outlined">
          Next.js
        </Button>
      </Flex>
    </Flex>
  )
}
