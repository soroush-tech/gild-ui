import { useMemo } from 'react'
import { Preview } from '@gild-ui/react-markdown/Preview'
import { View } from '@gild-ui/react/View'
import { rewriteReadmeLinks } from './utils/rewriteReadmeLinks'
import { stripReadmeChrome } from '@gild-ui/docs-content'

export interface ReadmeProps {
  /** Raw markdown source (a `?raw` import of a README or docs file). */
  source: string
  /** Drop the leading H1 and badge lines - for pages that render their own heading. */
  stripChrome?: boolean
  /** Drop the heading the README starts with, after its chrome: a package README's own title, which the page already shows. */
  stripTitle?: boolean
  /**
   * The file of the repo the source is (`packages/vue/src/Button/README.md`, from the repo's root):
   * its relative links are resolved from there.
   */
  file: string
}

/** The markdown without the heading it starts with. */
const withoutTitle = (markdown: string) => markdown.replace(/^#{1,6} [^\n]*\n+/, '')

/** Renders an in-repo markdown file with its relative links rewritten to site routes. */
export function Readme({
  source,
  stripChrome = false,
  stripTitle = false,
  file,
}: Readonly<ReadmeProps>) {
  const markdown = useMemo(() => {
    const body = stripChrome ? stripReadmeChrome(source) : source
    return rewriteReadmeLinks(stripTitle ? withoutTitle(body) : body, file)
  }, [source, stripChrome, stripTitle, file])
  return (
    <View>
      <Preview>{markdown}</Preview>
    </View>
  )
}
