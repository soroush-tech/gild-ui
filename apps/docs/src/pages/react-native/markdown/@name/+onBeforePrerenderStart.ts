import { platformSections } from '#src/common/nav'
import { sectionRoute } from '#src/common/sectionRoute'

// The concrete URLs the SSG emits for this parameterized route. sectionRoute keeps
// them base-relative inside a snapshot build of the section.
export function onBeforePrerenderStart(): string[] {
  return platformSections['react-native-markdown'].components.map((name) =>
    sectionRoute('react-native-markdown', `/${name}`)
  )
}
