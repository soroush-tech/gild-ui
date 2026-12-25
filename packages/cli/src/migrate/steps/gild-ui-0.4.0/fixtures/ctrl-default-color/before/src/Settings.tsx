import { Checkbox, Radio, Switch as Toggle } from '@gild-ui/react'

export function Settings() {
  return (
    <form>
      <Checkbox label="Remember me" color="default" />
      <Radio label="Daily" color="primary" />
      <Toggle label="Sync" color={'default'} />
      <Checkbox label="Newsletter" />
    </form>
  )
}
