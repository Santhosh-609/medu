import React from "react"
import { NotFoundError } from "@/lib/router"
import NotFound from "./not-found"

type Props = { children: React.ReactNode }
type State = { error?: Error }

/**
 * Routes `notFound()` throws to the themed 404 page. Any other error
 * propagates — there is intentionally no generic fallback page.
 */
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
    if (this.state.error) throw this.state.error
    return this.props.children
  }
}
