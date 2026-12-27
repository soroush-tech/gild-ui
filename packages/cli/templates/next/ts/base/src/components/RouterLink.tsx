'use client'

import type { MouseEvent } from 'react'
import { Link, type LinkProps } from '@gild-ui/react/Link'
import { useRouter } from 'next/navigation'

/**
 * Gild UI's Link to a page of the app: a click moves to it with no reload, as the router's own Link
 * does, and a click that opens a new tab still does.
 */
export function RouterLink({
  href,
  ...props
}: Omit<LinkProps, 'href' | 'onClick'> & { readonly href: string }) {
  const router = useRouter()
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const isNewTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey
    if (isNewTab || event.altKey) return
    event.preventDefault()
    router.push(href)
  }
  return <Link {...props} href={href} onClick={handleClick} />
}
