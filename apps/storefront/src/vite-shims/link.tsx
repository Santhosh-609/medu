import React from "react"
import { Link as RouterLink } from "react-router-dom"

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

export default function Link({ href, prefetch: _prefetch, passHref: _passHref, scroll: _scroll, legacyBehavior: _legacyBehavior, ...props }: LinkProps) {
  if (/^(https?:|mailto:|tel:|#)/i.test(href)) {
    const anchorProps = { ...props, href } as React.AnchorHTMLAttributes<HTMLAnchorElement>
    return <a {...anchorProps} />
  }
  const linkProps = { ...props, to: href } as React.ComponentProps<typeof RouterLink>
  return <RouterLink {...linkProps} />
}
