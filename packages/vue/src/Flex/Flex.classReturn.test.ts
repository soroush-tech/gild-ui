import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { createStyle, Global } from '@umber-style/vue'
import type { StyleTheme } from '../index'
import { ThemeProvider } from '../ThemeProvider'
import { Flex } from './Flex'

// Kept since UmberStyle 0.15.1 fixed it (umber-style#189). A class whose rule a `Global` took with it
// when it unmounted (@umber-style/core 0.15.0): a global set
// that is written while the root theme rule is on the page, and whose rules use a theme variable not
// used before, moves the root rule to the end of the sheet (`markUsed` -> `writeRoot` -> `removeAt`)
// before the set is entered in `globals`, so the place the set keeps of its rule is not moved down
// with the others: it names the rule after its own. Releasing the set then deletes that rule - here a
// class, which the cache still counts as written, so it never gets its rule back.

/** How many rules of the engine's style elements are rules of the class `className`. */
const ruleCount = (className: string) =>
  [...document.querySelectorAll('style[data-style]')].filter((element) =>
    element.textContent?.includes(`.${className}{`)
  ).length

/** Lets the engine's delayed releases run. */
const settle = async () => {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('a class keeps its rule when a Global unmounts', () => {
  it('with the plain engine of @umber-style/vue', async () => {
    const style = createStyle(
      { colors: { page: '#111111', text: '#eeeeee', box: '#2222ff' } },
      { prefix: 'repro' }
    )
    const Box = style.styled('div')(({ theme }: { theme: { colors: Record<string, string> } }) => ({
      background: theme.colors.box,
    }))
    const hasGlobal = ref(true)
    const wrapper = mount(
      defineComponent(
        () => () =>
          h(style.ThemeProvider, { theme: {} }, () => [
            hasGlobal.value
              ? h(style.Global, {
                  styles: [
                    (theme: { colors: Record<string, string> }) => ({
                      body: { background: theme.colors.page },
                    }),
                    (theme: { colors: Record<string, string> }) => ({
                      html: { color: theme.colors.text },
                    }),
                  ],
                })
              : null,
            h(Box, null, () => 'box'),
          ])
      ),
      { attachTo: document.body }
    )
    const className = wrapper.find('div').element.className
    expect(ruleCount(className)).toBe(1)

    hasGlobal.value = false
    await settle()

    expect(ruleCount(className)).toBe(1)
  })

  it('with Flex under the decorator of the Storybook, row -> column -> row', async () => {
    const direction = ref<'row' | 'column'>('row')
    // The decorator of `.storybook/preview.ts` around the story: the provider, the page's global
    // styles, the story.
    const Story = defineComponent(
      () => () =>
        h(ThemeProvider, { theme: darkTheme }, () => [
          h(Global, {
            styles: [
              (theme: StyleTheme) => ({ html: { fontFamily: theme.fonts.body } }),
              (theme: StyleTheme) => ({
                '*, *::before, *::after': { boxSizing: 'border-box' },
                body: { background: theme.background.primary, color: theme.text.initial },
              }),
            ],
          }),
          h(Flex, { flexDirection: direction.value, gap: 2, bg: 'secondary' }, () => 'A'),
        ])
    )
    const first = mount(Story, { attachTo: document.body })
    const row = first.find('div').element.className
    expect(ruleCount(row)).toBe(1)

    // Storybook renders the story again in a new app (a story switch, a hot update): the first app
    // unmounts, and its Global releases its sets.
    first.unmount()
    await settle()
    const wrapper = mount(Story, { attachTo: document.body })
    const flexClass = () => wrapper.find('div').element.className
    expect(flexClass()).toBe(row)
    expect(ruleCount(row)).toBe(1)

    direction.value = 'column'
    await settle()
    expect(ruleCount(flexClass())).toBe(1)

    direction.value = 'row'
    await settle()
    expect(ruleCount(row)).toBe(1)
  })
})
