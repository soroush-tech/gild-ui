import readme from 'packages/hooks/README.md?raw'
import { hookImportLine, hookSection } from '@gild-ui/docs-content'
import { DocPage } from '#src/common/DocPage/DocPage'
import { usePageContext } from '#src/hooks/usePageContext'

export default function Page() {
  const { name } = usePageContext().routeParams
  return (
    <DocPage
      source={hookSection(readme, name)}
      file="packages/hooks/README.md"
      importLine={hookImportLine(name)}
    />
  )
}
