import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { Form } from '../Form'
import { FormLabel } from './FormLabel'
import { rootCases } from '../utils/test/rootCases'

describe('FormLabel', () => {
  it('renders a label element with its text', () => {
    renderWithTheme(<FormLabel>Email</FormLabel>)
    const label = screen.getByText('Email')
    expect(label.tagName.toLowerCase()).toBe('label')
  })

  it('is a block with room under it, above its control', () => {
    renderWithTheme(<FormLabel>Email</FormLabel>)
    expect(screen.getByText('Email')).toHaveStyle({
      display: 'block',
      marginBottom: darkTheme.space[0.5],
    })
  })

  it('links htmlFor to the FormControl id', () => {
    renderWithTheme(
      <FormControl id="email">
        <FormLabel>Email</FormLabel>
      </FormControl>
    )
    expect(screen.getByText('Email')).toHaveAttribute('for', 'email')
  })

  it('takes the FormControl label id, or an explicit id', () => {
    const { rerender } = renderWithTheme(
      <FormControl id="email">
        <FormLabel>Email</FormLabel>
      </FormControl>
    )
    expect(screen.getByText('Email')).toHaveAttribute('id', 'email-label')
    rerender(
      <FormControl id="email">
        <FormLabel id="mine">Email</FormLabel>
      </FormControl>
    )
    expect(screen.getByText('Email')).toHaveAttribute('id', 'mine')
  })

  it('uses an explicit htmlFor over context', () => {
    renderWithTheme(
      <FormControl id="ctx">
        <FormLabel htmlFor="explicit">Email</FormLabel>
      </FormControl>
    )
    expect(screen.getByText('Email')).toHaveAttribute('for', 'explicit')
  })

  it('appends a required indicator from context', () => {
    renderWithTheme(
      <FormControl required>
        <FormLabel>Email</FormLabel>
      </FormControl>
    )
    expect(screen.getByText('Email *')).toBeInTheDocument()
  })

  it('appends a required indicator from an explicit prop', () => {
    renderWithTheme(<FormLabel required>Email</FormLabel>)
    expect(screen.getByText('Email *')).toBeInTheDocument()
  })

  it('renders without htmlFor or indicator outside a FormControl', () => {
    renderWithTheme(<FormLabel>Email</FormLabel>)
    const label = screen.getByText('Email')
    expect(label).not.toHaveAttribute('for')
  })

  it('forwards Typography props', () => {
    renderWithTheme(
      <FormLabel className="my-label" textTransform="uppercase">
        Email
      </FormLabel>
    )
    const label = screen.getByText('Email')
    expect(label).toHaveClass('my-label')
    expect(label).toHaveStyle({ textTransform: 'uppercase' })
  })

  describe('textColor', () => {
    it('inherits textColor from FormControl', () => {
      renderWithTheme(
        <FormControl textColor="success">
          <FormLabel>Email</FormLabel>
        </FormControl>
      )
      expect(screen.getByText('Email')).toHaveStyle({ color: darkTheme.text.success })
    })

    it('inherits textColor from a parent Form', () => {
      renderWithTheme(
        <Form textColor="info">
          <FormLabel>Email</FormLabel>
        </Form>
      )
      expect(screen.getByText('Email')).toHaveStyle({ color: darkTheme.text.info })
    })

    it('lets an explicit color win over context textColor', () => {
      renderWithTheme(
        <FormControl textColor="success">
          <FormLabel color="error">Email</FormLabel>
        </FormControl>
      )
      expect(screen.getByText('Email')).toHaveStyle({ color: darkTheme.text.error })
    })
  })
})

describe('FormLabel overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <FormLabel data-testid="root" {...props}>
          text
        </FormLabel>
      ),
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
