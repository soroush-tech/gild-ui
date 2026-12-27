'use client'

import { useMemo } from 'react'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { NavTreeContext } from './NavTreeContext'
import { navTreeStyles } from './NavTree.styles'
import type { NavTreeProps } from '@gild-ui/react-core/NavTree/NavTree/NavTree.types'

const NavTreeRoot = styled(Flex, { name: 'NavTree', label: 'NavTree' })(navTreeStyles)

/**
 * A tree of links to the pages of a site: its `NavGroup`s, each with its `NavLink`s, and any link of its
 * own. A column of links and lists: on the web plain markup, in the server-rendered page and working
 * with scripts off; on a phone the links open their address or the app's own screen. Put it in a
 * landmark of your own - a `nav`, or the panel of a `Sidebar`. Any `Flex` prop applies. Its props are
 * `@gild-ui/react`'s.
 */
export function NavTree({ color = 'primary', style, className, ...rest }: Readonly<NavTreeProps>) {
  const context = useMemo(() => ({ color }), [color])
  return (
    <NavTreeContext.Provider value={context}>
      <NavTreeRoot {...rest} {...mergeOverrides({ style, className })} />
    </NavTreeContext.Provider>
  )
}
