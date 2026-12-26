import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { DEFAULT_COLOR_CODE, planDefaultColor, reportDefaultColor } from './defaultColor'

/** An app of `files`. */
function appOf(files: Record<string, string>): MigrationApp {
  const tree: Record<string, string> = { 'package.json': '{}', ...files }
  return {
    packageJson: {},
    packageManager: FIXTURE_PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const placesOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' ? [{ line: change.line, code: change.code }] : []
  )

const linesOf = (changes: Change[]) =>
  placesOf(changes).flatMap(({ line, code }) => (code === DEFAULT_COLOR_CODE ? [line] : []))

describe('reportDefaultColor', () => {
  it('reports Checkbox, Radio and Switch of every platform given color="default", by any local name, and nothing else', () => {
    const text = [
      "import { Checkbox, Radio as Choice, Tabs } from '@gild-ui/react'",
      "import { Switch as PhoneSwitch } from '@gild-ui/react-native/Switch'",
      "import { Checkbox as HybridBox } from '@gild-ui/react-hybrid/Checkbox'",
      "import { Switch as Other } from 'elsewhere'",
      "import { type Radio as TypeRadio } from '@gild-ui/react/Radio'",
      "import Default from '@gild-ui/react/Switch'",
      'const view = (',
      '  <Tabs>',
      '    <Checkbox color="default" />',
      '    <Choice label="b" color={\'default\'} />',
      '    <PhoneSwitch {...props} color="default" />',
      '    <HybridBox',
      '      checked',
      '      color="default"',
      '    />',
      '    <Other color="default" />',
      '    <Checkbox color="primary" />',
      '    <Checkbox color={tone} />',
      '    <Checkbox color />',
      '    <Checkbox colour="default" />',
      '    <Tabs color="default" />',
      '    <Default color="default" />',
      '    <TypeRadio color="default" />',
      '    <Checkbox.Item color="default" />',
      '  </Tabs>',
      ')',
    ].join('\n')
    expect(linesOf(reportDefaultColor('src/Form.tsx', text))).toEqual([9, 10, 11, 14])
    const [first] = reportDefaultColor('src/Form.tsx', text)
    expect(first.kind === 'report' && first.message).toBe(
      '[CTRL-001] `<Checkbox>` is given `color="default"` here. Gild UI 0.4 draws `color="default"` in the theme\'s palette.default, as any palette color, on Checkbox, Radio and Switch too, which 0.3 drew in text.secondary: to keep the look of 0.3, drop `color` and set the theme\'s selectionControl.color, the color the three draw with no color of their own, to its text.secondary; to take palette.default, leave it. The guide: https://github.com/soroush-tech/gild-ui/blob/main/packages/cli/docs/command-line.md#from-gild-ui-03-to-04'
    )
  })

  it('reports a control of a Vue template given color="default", as text or bound, past a comment', () => {
    const text = [
      '<script setup lang="ts">',
      "import { Checkbox, Switch as Toggle } from '@gild-ui/vue'",
      "import { Radio } from 'elsewhere'",
      '</script>',
      '',
      '<template>',
      '  <!-- <Checkbox color="default" /> -->',
      '  <Checkbox color="default" label="a" />',
      '  <checkbox :color="\'default\'" />',
      '  <Toggle',
      '    v-bind:color=\'"default"\'',
      '  />',
      "  <toggle color='default'></toggle>",
      '  <Checkbox color="primary" data-color="default" />',
      '  <Checkbox :color="tone" />',
      '  <Radio color="default" />',
      '  <CheckboxGroup color="default" />',
      '</template>',
    ].join('\n')
    expect(linesOf(reportDefaultColor('src/Form.vue', text))).toEqual([8, 9, 11, 13])
  })

  it('reads a Vue file with no template, or no control, and a script in JavaScript', () => {
    const script =
      "<script>\nimport { Checkbox } from '@gild-ui/vue'\nconst color = 'default'\n</script>"
    expect(reportDefaultColor('src/a.vue', script)).toEqual([])
    const none = [
      '<script setup>',
      "import { Button } from '@gild-ui/vue'",
      '</script>',
      '<template><Button color="default" /></template>',
    ].join('\n')
    expect(reportDefaultColor('src/b.vue', none)).toEqual([])
  })

  it('reads files of Gild UI that name color and default alone, and reports one that does not parse', () => {
    expect(reportDefaultColor('src/look.css', '@gild-ui/ color: default')).toEqual([])
    expect(reportDefaultColor('src/a.tsx', '<Checkbox color="default" />')).toEqual([])
    expect(reportDefaultColor('src/a.tsx', "import '@gild-ui/react'")).toEqual([])
    const [parse] = reportDefaultColor(
      'src/a.tsx',
      'import \'@gild-ui/react\'\n<b color="default" ('
    )
    expect(parse).toMatchObject({ kind: 'report', path: 'src/a.tsx', line: 1, code: 'PARSE' })
    const vue =
      '<script setup lang="ts">\nimport \'@gild-ui/vue\'\nconst color = (\n</script>\n<template><b color="default" /></template>'
    expect(placesOf(reportDefaultColor('src/a.vue', vue))).toEqual([{ line: 1, code: 'PARSE' }])
  })
})

describe('planDefaultColor', () => {
  it("reports over the app's files", () => {
    const app = appOf({
      'src/a.tsx':
        'import { Switch } from \'@gild-ui/react\'\nexport const s = <Switch color="default" />',
      'src/b.ts': "export const color = 'default'",
    })
    expect(planDefaultColor(app)).toMatchObject([
      { path: 'src/a.tsx', line: 2, code: DEFAULT_COLOR_CODE },
    ])
  })
})
