import { render, screen } from '@testing-library/react'
import { TableControl } from './TableControl'

const data = [
  { name: 'b', size: 2 },
  { name: 'a', size: 3 },
  { name: 'c', size: 1 },
]

describe('TableControl', () => {
  it('renders every row as it is, with neither sort nor pagination', () => {
    render(
      <ul>
        <TableControl data={data}>{(row) => <li key={row.name}>{row.name}</li>}</TableControl>
      </ul>
    )
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['b', 'a', 'c'])
  })

  it('renders the rows of the page, sorted by the column', () => {
    render(
      <ul>
        <TableControl
          data={data}
          sort={{ size: { isActive: true, direction: 'asc' } }}
          pagination={{ page: 0, rowsPerPage: 2 }}
        >
          {(row, index) => <li key={row.name}>{`${index}:${row.name}`}</li>}
        </TableControl>
      </ul>
    )
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['0:c', '1:b'])
  })
})
