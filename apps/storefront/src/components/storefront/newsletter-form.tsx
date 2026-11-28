"use client"

import { ArrowRight, Mail } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui"

export default function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (email.trim()) setSent(true)
      }}
      className="max-w-md"
    >
      <div className="flex items-center gap-3 rounded-field bg-white px-4 py-2 text-ink">
        <Mail className="size-5 shrink-0 text-slate" aria-hidden />
        <input
          type="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setSent(false)
          }}
          placeholder="Enter your email"
          aria-label="Email address"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate"
        />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          aria-label="Subscribe"
          className="text-ink"
        >
          <ArrowRight className="size-5" aria-hidden />
        </Button>
      </div>
      {sent && (
        <p className="mt-2 text-xs text-white/70">
          Thanks for subscribing — you&apos;re on the list.
        </p>
      )}
    </form>
  )
}
