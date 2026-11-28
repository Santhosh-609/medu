const emit = (detail: string) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("frontend:revalidate", { detail }))
  }
}

/** Local replacement for Next's revalidateTag. Views subscribe to this event. */
export const revalidateTag = (tag: string, _options?: unknown) => emit(tag)

/** Local replacement for Next's revalidatePath. */
export const revalidatePath = (path: string, _type?: string) => emit(path)

/** Subscribe to refresh events emitted by data mutations. */
export const onRevalidate = (handler: (detail: string) => void) => {
  if (typeof window === "undefined") return () => {}
  const listener = (event: Event) =>
    handler((event as CustomEvent<string>).detail)
  window.addEventListener("frontend:revalidate", listener)
  return () => window.removeEventListener("frontend:revalidate", listener)
}
