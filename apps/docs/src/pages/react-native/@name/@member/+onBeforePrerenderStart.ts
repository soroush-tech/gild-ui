import { platformSections } from '#src/common/nav'
import { sectionRoute } from '#src/common/sectionRoute'

// The concrete URLs the SSG emits for this parameterized route: a page for each member of a family.
export function onBeforePrerenderStart(): string[] {
  return Object.entries(platformSections['react-native'].members).flatMap(([family, members]) =>
    members.map((member) => sectionRoute('react-native', `/${family}/${member}`))
  )
}
