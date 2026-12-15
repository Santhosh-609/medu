import { useEffect, useRef, useState } from "react"

type AsyncState<T> = {
  data: T
  loading: boolean
  error?: unknown
}

/**
 * Client-side equivalent of an async Server Component. The loader keeps the
 * exact same Medusa data calls as the original pages; the hook just resolves
 * them in the browser and re-runs them after `revalidateTag` / `router.refresh`.
 */
export function useAsyncData<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({
    data: undefined as T,
    loading: true,
  })
  const [version, setVersion] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let alive = true
    setState((previous) => ({ ...previous, loading: true, error: undefined }))
    loaderRef
      .current()
      .then((data) => {
        if (alive) setState({ data, loading: false })
      })
      .catch((error) => {
        if (alive) setState({ data: undefined as T, error, loading: false })
      })
    return () => {
      alive = false
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])

  useEffect(() => {
    const onRevalidate = () => setVersion((value) => value + 1)
    window.addEventListener("frontend:revalidate", onRevalidate)
    return () => window.removeEventListener("frontend:revalidate", onRevalidate)
  }, [])

  return { ...state, reload: () => setVersion((value) => value + 1) }
}
