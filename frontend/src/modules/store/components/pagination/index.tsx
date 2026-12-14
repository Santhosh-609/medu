"use client"

import { clx } from "@modules/common/components/ui"
import { Button } from "@/components/ui"
import { usePathname, useRouter, useSearchParams } from "@/lib/router"

export function Pagination({
  page,
  totalPages,
  variant = "text",
  onPageChange,
  'data-testid': dataTestid
}: {
  page: number
  totalPages: number
  variant?: "text" | "circle"
  onPageChange?: (page: number) => void
  'data-testid'?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Helper function to generate an array of numbers within a range
  const arrayRange = (start: number, stop: number) =>
    Array.from({ length: stop - start + 1 }, (_, index) => start + index)

  // Function to handle page changes
  const handlePageChange = (newPage: number) => {
    if (onPageChange) {
      onPageChange(newPage)
      return
    }

    const params = new URLSearchParams(searchParams)
    params.set("page", newPage.toString())
    router.push(`${pathname}?${params.toString()}`)
  }

  // Function to render a page button
  const renderPageButton = (
    p: number,
    label: string | number,
    isCurrent: boolean
  ) => {
    if (variant === "circle") {
      return (
        <Button
          key={p}
          type="button"
          variant={isCurrent ? "primary" : "outline"}
          size="icon"
          shape="pill"
          aria-label={`Page ${p}`}
          aria-current={isCurrent ? "page" : undefined}
          disabled={isCurrent}
          className={clx(
            "text-sm",
            !isCurrent && "border-line/70 bg-well text-ink-2 shadow-sink"
          )}
          onClick={() => handlePageChange(p)}
        >
          {label}
        </Button>
      )
    }

    return (
      <button
        key={p}
        className={clx("txt-xlarge-plus text-ui-fg-muted", {
          "text-ui-fg-base hover:text-ui-fg-subtle": isCurrent,
        })}
        disabled={isCurrent}
        onClick={() => handlePageChange(p)}
      >
        {label}
      </button>
    )
  }

  // Function to render ellipsis
  const renderEllipsis = (key: string) => (
    <span
      key={key}
      className={clx("txt-xlarge-plus text-ui-fg-muted cursor-default", {
        "flex size-10 items-center justify-center rounded-circle bg-well text-sm":
          variant === "circle",
      })}
    >
      ...
    </span>
  )

  // Function to render page buttons based on the current page and total pages
  const renderPageButtons = () => {
    const buttons: any[] = []

    if (totalPages <= 7) {
      // Show all pages
      buttons.push(
        ...arrayRange(1, totalPages).map((p) =>
          renderPageButton(p, p, p === page)
        )
      )
    } else {
      // Handle different cases for displaying pages and ellipses
      if (page <= 4) {
        // Show 1, 2, 3, 4, 5, ..., lastpage
        buttons.push(
          ...arrayRange(1, 5).map((p) => renderPageButton(p, p, p === page))
        )
        buttons.push(renderEllipsis("ellipsis1"))
        buttons.push(
          renderPageButton(totalPages, totalPages, totalPages === page)
        )
      } else if (page >= totalPages - 3) {
        // Show 1, ..., lastpage - 4, lastpage - 3, lastpage - 2, lastpage - 1, lastpage
        buttons.push(renderPageButton(1, 1, 1 === page))
        buttons.push(renderEllipsis("ellipsis2"))
        buttons.push(
          ...arrayRange(totalPages - 4, totalPages).map((p) =>
            renderPageButton(p, p, p === page)
          )
        )
      } else {
        // Show 1, ..., page - 1, page, page + 1, ..., lastpage
        buttons.push(renderPageButton(1, 1, 1 === page))
        buttons.push(renderEllipsis("ellipsis3"))
        buttons.push(
          ...arrayRange(page - 1, page + 1).map((p) =>
            renderPageButton(p, p, p === page)
          )
        )
        buttons.push(renderEllipsis("ellipsis4"))
        buttons.push(
          renderPageButton(totalPages, totalPages, totalPages === page)
        )
      }
    }

    return buttons
  }

  // Render the component
  return (
    <div className="flex justify-center w-full mt-12">
      <div
        className={clx("flex items-center", variant === "circle" ? "gap-2" : "gap-3 items-end")}
        data-testid={dataTestid}
      >
        {renderPageButtons()}
      </div>
    </div>
  )
}
