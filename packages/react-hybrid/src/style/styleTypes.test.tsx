// The style types, checked by both type checks of the package (`tsc` and `tsc -p tsconfig.native.json`)
// with the engine's strict option on (`type-checks/strictStyles.d.ts`): a style only one platform draws
// is a type error outside its `web` or `native` part. The cases run as tests too, so they stay compiled.
import { expectTypeOf } from 'vitest'
import type { HybridTheme } from '@gild-ui/shared/hybrid/theme'
import { BaseView } from '../base'
import {
  StyleSheet,
  type SharedEm,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { styled } from './styled'

describe('the style types', () => {
  it('refuse at the top level what one platform alone draws, and take it in its part', () => {
    const accepted: SharedStyleObject[] = [
      { display: 'flex', padding: 8, width: '50%' },
      { web: { display: 'grid', '&:hover': { opacity: 0.8 }, float: 'left' } },
      { native: { elevation: 2 } },
    ]
    const rejected: SharedStyleObject[] = [
      // @ts-expect-error `grid` is the web's alone
      { display: 'grid' },
      // @ts-expect-error a nested selector is the web's alone
      { '&:hover': { opacity: 0.8 } },
      // @ts-expect-error `elevation` is a phone's alone
      { elevation: 2 },
      // @ts-expect-error `float` is the web's alone
      { float: 'left' },
      // @ts-expect-error a misspelt key
      { backgroudColor: 'red' },
      // @ts-expect-error a phone's key inside the web's part
      { web: { elevation: 2 } },
      // @ts-expect-error a selector inside a phone's part
      { native: { '&:hover': { opacity: 0.8 } } },
    ]
    expect(accepted).toHaveLength(3)
    expect(rejected).toHaveLength(7)
  })

  it('hold the styles of `styled` and of `StyleSheet` to the same rule', () => {
    const made = [
      // @ts-expect-error `grid` is the web's alone
      styled(BaseView)({ display: 'grid' }),
      styled(BaseView)({ web: { display: 'grid' } }),
    ]
    const sheet = StyleSheet.create({
      // @ts-expect-error `grid` is the web's alone
      grid: { display: 'grid' },
      flex: { display: 'flex' },
    })
    expect(made).toHaveLength(2)
    expect(Object.keys(sheet)).toEqual(['grid', 'flex'])
  })

  it('takes a length both platforms draw, and leaves any other unit to web', () => {
    // A shared length is a number, a percentage or a length in rem: one spelling for each, which both
    // platforms read alike. `10px` is the number 10, and any other unit goes in `web`.
    const style: SharedStyleObject = { padding: 10, width: '50%', height: '14rem' }
    // @ts-expect-error a length in px is written as its number
    const inPixels: SharedStyleObject = { padding: '10px' }
    const onTheWeb: SharedStyleObject = { web: { padding: '10px' } }
    expect([style, inPixels, onTheWeb]).toHaveLength(3)
  })

  it('give a style function the lengths of the theme as numbers', () => {
    expectTypeOf<StyleTheme>().toEqualTypeOf<HybridTheme>()
    expectTypeOf<StyleTheme['space'][2]>().toEqualTypeOf<number>()
    expectTypeOf<StyleTheme['space']['auto']>().toEqualTypeOf<'auto'>()
    expectTypeOf<StyleTheme['radii']['md']>().toEqualTypeOf<number>()
    expectTypeOf<StyleTheme['borderWidths']['thin']>().toEqualTypeOf<number>()
    expectTypeOf<StyleTheme['icon']['md']>().toExtend<number>()
    // A letter spacing in em is what `em()` writes, which a phone reads against the font size; one in px is a number.
    expectTypeOf<StyleTheme['letterSpacings']['wide']>().toExtend<SharedEm | number>()
    expectTypeOf<SharedEm>().toExtend<StyleTheme['letterSpacings']['wide']>()
    expectTypeOf<StyleTheme['fontSizes'][0]>().toEqualTypeOf<number>()
    expectTypeOf<StyleTheme['text']['initial']>().toEqualTypeOf<string>()
    // `sizes` names keys of `space`, not lengths.
    expectTypeOf<StyleTheme['sizes']['md']['paddingTop']>().not.toEqualTypeOf<number>()
  })
})
