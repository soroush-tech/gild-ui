import usage from 'content/docs/usage.md?raw'
import { DocPage } from '#src/common/DocPage/DocPage'

export default function Page() {
  return <DocPage source={usage} file="apps/docs/content/docs/usage.md" />
}
