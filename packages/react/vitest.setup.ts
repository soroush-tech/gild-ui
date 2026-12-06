import '@testing-library/jest-dom/vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from './src/engine/configure'

// The engine is configured once, before any test file defines a styled component.
configure({ serverTheme: darkTheme })
