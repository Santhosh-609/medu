"use client"

import { ReactNode, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/cn"

/** Reveals content once as it enters the viewport (respects reduced motion). */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        "h-full",
        visible ? "animate-reveal-up" : "opacity-0",
        "motion-reduce:animate-none motion-reduce:opacity-100",
        className
      )}
    >
      {children}
    </div>
  )
}

export default Reveal
