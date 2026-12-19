import { useEffect, useState } from 'react'

/** The current page id taken from the URL hash, for example #console. */
export function useHash(fallback: string): string {
  const read = () => window.location.hash.replace('#', '') || fallback
  const [page, setPage] = useState(read)
  useEffect(() => {
    const onChange = () => setPage(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  })
  return page
}
