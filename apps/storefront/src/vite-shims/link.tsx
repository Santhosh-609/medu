import React from "react"
import { Link as RouterLink } from "react-router-dom"

import { normalizeHref } from "@lib/util/url"

import { prepareLinkScroll } from "./navigation"

type LinkProps = {
  href: string
  children?: React.ReactNode
  className?: string
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  target?: string
  rel?: string
  replace?: boolean
  prefetch?: boolean
  passHref?: boolean
  scroll?: boolean
  legacyBehavior?: boolean
  [key: string]: unknown
}

export default function Link({
  href,
  scroll,
  onClick,
  prefetch: _prefetch,
  passHref: _passHref,
  legacyBehavior: _legacyBehavior,
  ...props
}: LinkProps) {
  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
    prepareLinkScroll(scroll)
    onClick?.(event)
  }

  if (/^(https?:|mailto:|tel:|#)/i.test(href)) {
    const anchorProps = {
      ...props,
      href,
      onClick: handleClick,
    } as React.AnchorHTMLAttributes<HTMLAnchorElement>
    return <a {...anchorProps} />
  }
  const linkProps = {
    ...props,
    to: normalizeHref(href),
    onClick: handleClick,
  } as React.ComponentProps<typeof RouterLink>
  return <RouterLink {...linkProps} />
}
