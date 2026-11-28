import React from "react"
import { NotFoundError } from "next/navigation"
import NotFound from "./not-found"

type Props = { children: React.ReactNode }
type State = { error?: Error }

export default class RouteErrorBoundary extends React.Component<Props, State> {
  state: State = {}

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    if (!(error instanceof NotFoundError)) {
      console.error("Storefront route error", error)
    }
  }

  render() {
    if (this.state.error instanceof NotFoundError) return <NotFound />
    if (this.state.error) {
      return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="text-2xl-semi text-ui-fg-base">Something went wrong</h1>
          <p className="text-small-regular text-ui-fg-subtle">
            Please refresh the page and try again.
          </p>
          <button
            type="button"
            className="key-button rounded-circle px-5 py-2.5 text-sm font-semibold"
            onClick={() => window.location.reload()}
          >
            Refresh
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
