import React from "react"

type ImageProps = {
  src: string | { src?: string; url?: string }
  alt?: string
  fill?: boolean
  priority?: boolean
  sizes?: string
  quality?: number
  width?: number
  height?: number
  className?: string
  style?: React.CSSProperties
  [key: string]: unknown
}

/**
 * Drop-in replacement for next/image. The storefront uses `unoptimized: true`
 * in Next config, so behaviour is identical to a plain <img>. `fill` keeps the
 * absolutely-positioned contract its parents rely on.
 */
export default function Image({
  src,
  alt = "",
  fill,
  priority,
  sizes: _sizes,
  quality: _quality,
  className = "",
  style,
  ...rest
}: ImageProps) {
  const url = typeof src === "string" ? src : src?.src || src?.url || ""
  const fillStyle: React.CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style }
    : style || {}

  return (
    <img
      src={url}
      alt={alt}
      className={`${fill ? "absolute inset-0 h-full w-full" : ""} ${className}`.trim()}
      style={fillStyle}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...rest}
    />
  )
}
