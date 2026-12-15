import { useState } from 'react'
import { styled } from '@gild-ui/react'
import { TransferList, type TransferListItem } from '@gild-ui/react/TransferList'

const WideList = styled(TransferList)({ width: '100%' })

/** The members of a team: the people on the left, the team on the right. */
export function Teams({ members }: { members: TransferListItem[] }) {
  const [team, setTeam] = useState<string[]>([])
  return (
    <>
      <TransferList
        items={members}
        value={team}
        onChange={setTeam}
        leftLabel="People"
        rightLabel="Team"
        moveRightLabel="Add to the team"
        moveLeftLabel="Take off the team"
      />
      <WideList items={members} value={team} onChange={setTeam} />
    </>
  )
}
