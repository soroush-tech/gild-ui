'use client'

import { useMemo } from 'react'
import { styled } from '../../style/styled'
import { navTreeStyles } from '@gild-ui/shared/styles/NavTree'
import { Flex } from '../../Flex'
import { mergeOverrides } from '#overrides'
import { NavTreeContext } from '../NavTreeContext'
import type { NavTreeProps } from './NavTree.types'

export type { NavTreeProps } from './NavTree.types'

const NavTreeRoot = styled(Flex, { name: 'NavTree', label: 'NavTree' })(navTreeStyles)

/**
 * @description A tree of links to the pages of a site: its `NavGroup`s, each with its `NavLink`s,
 * and any link of its own. It is a column of plain markup - links and lists, nothing that needs
 * JavaScript - so it is in the server-rendered page and works with scripts off; a group that
 * folds is a native `details`. Put it in a landmark of your own - a `nav`, or the panel of a
 * `Sidebar`. Any `Flex` prop applies.
 */
export function NavTree({ color = 'primary', style, className, ...rest }: Readonly<NavTreeProps>) {
  const context = useMemo(() => ({ color }), [color])
  return (
    <NavTreeContext.Provider value={context}>
      <NavTreeRoot {...rest} {...mergeOverrides({ style, className })} />
    </NavTreeContext.Provider>
  )
}
