"use client"

import { useEffect, useRef } from "react"

import { Check } from "@/components/icons"
import { cn } from "@/lib/cn"
import { getOrderTrackSteps, ORDER_TRACKING_COPY } from "@/lib/order-tracking"
import type { HttpTypes } from "@/types/domain"

/**
 * Horizontal order-tracking stepper: placed → processing → shipped →
 * delivered, derived from the order's fulfilment data. Deep-linkable
 * via `#order-tracking` (scrolls into view on arrival).
 */
export const ORDER_TRACKING_ANCHOR = "order-tracking"

const OrderTracker = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const { canceled, steps } = getOrderTrackSteps(order)

  useEffect(() => {
    if (window.location.hash === `#${ORDER_TRACKING_ANCHOR}`) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id={ORDER_TRACKING_ANCHOR}
      className="scroll-mt-28"
      aria-label={ORDER_TRACKING_COPY.title}
    >
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">
        {ORDER_TRACKING_COPY.title}
      </h2>
      {canceled ? (
        <p className="mt-3 inline-flex rounded-field bg-danger/10 px-3 py-1.5 text-sm font-semibold text-danger">
          {ORDER_TRACKING_COPY.canceled}
        </p>
      ) : (
        <ol className="mt-6 flex">
          {steps.map((step, index) => {
            const reached = steps[index - 1]?.state !== "upcoming" && index > 0
            return (
              <li key={step.key} className="relative min-w-0 flex-1">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-[calc(-50%+18px)] right-[calc(50%+18px)] top-4 h-0.5 rounded-full",
                      reached ? "bg-blue" : "bg-line",
                    )}
                  />
                )}
                <div className="relative flex flex-col items-center text-center">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full",
                      step.state === "done" && "bg-blue text-white",
                      step.state === "current" &&
                        "bg-surface text-blue ring-2 ring-blue ring-offset-2 ring-offset-surface",
                      step.state === "upcoming" && "border border-line bg-well text-slate",
                    )}
                  >
                    {step.state === "done" ? (
                      <Check className="size-4" />
                    ) : (
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          step.state === "current" ? "bg-blue" : "bg-slate/40",
                        )}
                      />
                    )}
                  </span>
                  <span
                    className={cn(
                      "mt-2 px-1 text-[11px] font-semibold leading-tight sm:text-sm",
                      step.state === "upcoming" ? "text-slate" : "text-ink",
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="mt-0.5 min-h-4 px-1 text-[10px] leading-tight text-slate sm:text-xs">
                    {step.date ?? ""}
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default OrderTracker
