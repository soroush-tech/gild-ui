import { Preview } from '@gild-ui/react-markdown/Preview'
import { View } from '@gild-ui/react/View'

const source = `# Markdown

Rendered by a **client component** that a server component page imports.

\`\`\`ts
const answer: number = 42
\`\`\`

\`\`\`mermaid
graph LR
  Server --> Client
\`\`\`
`

// A server component page: `Preview` is a client component of `@gild-ui/react-markdown`, so the
// server renders its HTML (the code highlighted, the diagram's source) and the browser hydrates it
// and draws the diagram.
export default function MarkdownPage() {
  return (
    <View as="main" p={4} data-testid="markdown">
      <Preview>{source}</Preview>
    </View>
  )
}
