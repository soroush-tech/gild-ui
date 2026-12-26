import '@testing-library/jest-dom/vitest'
import { createCache } from '@umber-style/cache'
import { darkTheme } from '@gild-ui/core/theme'
import { PREFIX } from '@gild-ui/shared/engine/prefix'
import { configureEngine } from './src/styleEngine'

// The engine is configured once, before any test file defines a styled component, as the
// `configure` of each platform package does: Gild UI's prefix, and the dark theme for anything with
// no provider above it.
configureEngine({ serverTheme: darkTheme, cache: createCache({ key: PREFIX }) })
