// Next.js `revalidateTag` replacement. Data modules keep their original calls;
// in the SPA they simply notify mounted views to refetch.
const emit = (detail: string) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("medusa:revalidate", { detail }))
  }
}

export const revalidateTag = (tag: string, _options?: unknown) => emit(tag)
export const revalidatePath = (path: string, _type?: string) => emit(path)
