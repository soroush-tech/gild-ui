import type { FunctionComponent } from 'react'
import type { NativeSelectProps } from '@gild-ui/react-core/NativeSelect/NativeSelect.types'

// The one declaration of `NativeSelect`, the one component that is a platform pair: its web file and
// its `.native` file are both annotated with it, and the two type checks of the package prove they agree.

/** `NativeSelect`, on both platforms: the browser's own `<select>` on the web, `Select`'s list on a phone. */
export type NativeSelectComponent = FunctionComponent<Readonly<NativeSelectProps>>
