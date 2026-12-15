'use client'

import { createContext } from 'react'
import type { ButtonGroupItem } from '@gild-ui/shared/props/ButtonGroup'

// Neither platform styles a child from its group here: no `> *:first-of-type` on a phone, and one
// source for both. The group tells each child its place through this context, and the button draws it.

/** The place of a button in the group around it, or `null` outside a group. */
export const ButtonGroupItemContext = createContext<ButtonGroupItem | null>(null)
