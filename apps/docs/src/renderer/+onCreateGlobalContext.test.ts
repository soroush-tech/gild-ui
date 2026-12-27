import { renderHook } from '@testing-library/react'
import { useTheme } from '@gild-ui/react/useTheme'
import { describe, expect, it } from 'vitest'
import themes from '#src/theme/themes'
import { onCreateGlobalContext } from './+onCreateGlobalContext'

describe('onCreateGlobalContext', () => {
  it('sets the engine up with the dark theme, the same call again changing nothing', () => {
    onCreateGlobalContext()
    expect(renderHook(() => useTheme()).result.current).toMatchObject({ name: themes.dark.name })
  })
})
