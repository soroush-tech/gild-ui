'use client'

import type { ComponentProps, ComponentType } from 'react'
import type { PropsTaking, WrappedComponent } from '@umber-style/react'
import { withTheme as engineWithTheme } from './engine.client'
import type { AppTheme } from './themes'

/**
 * The engine's `withTheme`, typed with the theme the app registered: it hands a class component the
 * active theme as its `theme` prop, and a component whose `theme` is of another type is a type error.
 */
export const withTheme = engineWithTheme as unknown as <
  C extends ComponentType<PropsTaking<ComponentProps<C>, 'theme', AppTheme>>,
>(
  component: C
) => WrappedComponent<C, 'theme'>
