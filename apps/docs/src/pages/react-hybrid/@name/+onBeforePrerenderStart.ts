import { platformSections } from '#src/common/nav'
import { sectionRoute } from '#src/common/sectionRoute'

// The concrete URLs the SSG emits for this parameterized route. sectionRoute keeps
// them base-relative inside a snapshot build of the section.
export function onBeforePrerenderStart(): string[] {
  return platformSections['react-hybrid'].components.map((name) =>
    sectionRoute('react-hybrid', `/${name}`)
  )
}
