import { useLayoutEffect, type ReactNode } from 'react'

/** Sets the page's writing direction from the toolbar, as an app sets it on `<html>`. */
export function PageDirection({
  dir,
  children,
}: Readonly<{ dir: 'ltr' | 'rtl'; children: ReactNode }>) {
  useLayoutEffect(() => {
    document.documentElement.dir = dir
  }, [dir])
  return children
}
