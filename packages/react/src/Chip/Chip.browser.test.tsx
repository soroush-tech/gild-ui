import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '#src/utils/test/renderWithTheme'
import { Chip } from './Chip'

// The size of a chip is measured from real layout, which jsdom doesn't have.

describe('Chip in a browser', () => {
  it('is the same size in every variant, so a chip that turns filled when selected moves nothing', () => {
    renderWithTheme(
      <>
        {(['contained', 'outlined', 'text'] as const).map((variant) => (
          <Chip
            key={variant}
            label="Design"
            variant={variant}
            slotProps={{ root: { 'data-testid': variant } }}
          />
        ))}
      </>
    )
    const size = (variant: string) => {
      const { width, height } = screen.getByTestId(variant).getBoundingClientRect()
      return { width, height }
    }
    expect(size('contained')).toEqual(size('outlined'))
    expect(size('contained')).toEqual(size('text'))
  })
})
