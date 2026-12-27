import { MenuItem } from '@gild-ui/react/MenuItem'
import { NavGroup, NavLink, NavTree } from '@gild-ui/react/NavTree'
import { Select } from '@gild-ui/react/Select'
import { View } from '@gild-ui/react/View'
import { railItemFor, sectionFor, sitePath, type NavGroup as DocsNavGroup } from '#src/common/nav'
import { PACKAGES as PACKAGE_LIST } from '#src/common/packages'
import { usePageContext } from '#src/hooks/usePageContext'

const normalize = (path: string): string => (path.endsWith('/') ? path : `${path}/`)

// The packages, in the order they are listed - each opens its docs.
const PACKAGES = PACKAGE_LIST.map((entry) => ({
  pkg: entry.docs,
  label: entry.name,
  href: sitePath(entry.docs, '/'),
}))

function DocsGroup({ group, current }: Readonly<{ group: DocsNavGroup; current: string }>) {
  return (
    <NavGroup
      label={group.label}
      isCollapsible={group.isCollapsible}
      isOpen={group.items.some((item) => item.href === current)}
    >
      {group.items.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          isCurrent={current === item.href}
          isExternal={item.isExternal}
          note={item.note}
        >
          {item.label}
        </NavLink>
      ))}
    </NavGroup>
  )
}

/** The sidebar of the part of the docs the page belongs to - the tree the rail's item opens. */
export function DocsNav() {
  const { urlPathname } = usePageContext()
  const current = normalize(urlPathname || '/')
  const section = sectionFor(current)
  const active = railItemFor(section, current)
  return (
    <View as="nav" aria-label={section.label}>
      <View mb={2}>
        <Select
          aria-label="Package"
          fullWidth
          borderRadius="lg"
          value={PACKAGES.find(({ pkg }) => pkg === section.pkg)?.href}
          onChange={(href) => window.location.assign(String(href))}
        >
          {PACKAGES.map(({ pkg, label, href }) => (
            <MenuItem key={pkg} value={href}>
              {label}
            </MenuItem>
          ))}
        </Select>
      </View>
      <NavTree>
        {active.groups.map((group) => (
          <DocsGroup key={group.label} group={group} current={current} />
        ))}
      </NavTree>
    </View>
  )
}
