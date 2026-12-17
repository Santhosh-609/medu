"use client"

import { useState } from "react"

import { ChevronLeft, ChevronRight, Star } from "@/components/icons"
import { cn } from "@/lib/cn"
import {
  DESKTOP_REVIEW_LIMIT,
  DESKTOP_REVIEW_SLOTS,
  MOBILE_REVIEW_LIMIT,
  REVIEWS,
  REVIEWS_COPY,
  reviewNameClass,
  reviewNavButtonClass,
  reviewSourceClass,
  reviewTextClass,
  type StoreReview,
} from "@/lib/reviews"

const desktopReviews = REVIEWS.slice(0, DESKTOP_REVIEW_LIMIT)
const mobileReviews = REVIEWS.slice(0, MOBILE_REVIEW_LIMIT)
const slots = Math.min(DESKTOP_REVIEW_SLOTS, desktopReviews.length)
const maxIndex = Math.max(0, desktopReviews.length - slots)

function Rating() {
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={REVIEWS_COPY.ratingLabel}
      role="img"
    >
      {Array.from({ length: 5 }, (_, star) => (
        <Star
          key={star}
          className="size-4 fill-current text-blue-key"
          aria-hidden
        />
      ))}
    </span>
  )
}

function ReviewCard({
  review,
  className,
}: {
  review: StoreReview
  className?: string
}) {
  const initials = review.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

  return (
    <figure
      className={cn(
        "flex h-full flex-col justify-between gap-6 rounded-card border border-line bg-surface p-6 shadow-float",
        className
      )}
    >
      <Rating />
      <blockquote className={reviewTextClass()}>
        {`“${review.text}”`}
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-circle bg-blue-tint font-body text-xs font-bold text-blue">
          {initials}
          {review.avatar && (
            <img
              src={review.avatar}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.style.display = "none"
              }}
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </span>
        <span className="min-w-0">
          <span className={reviewNameClass()}>{review.name}</span>
          <span className={reviewSourceClass()}>{REVIEWS_COPY.sourceLabel}</span>
        </span>
      </figcaption>
    </figure>
  )
}

export default function ReviewsSection() {
  const [index, setIndex] = useState(0)

  const navigate = (direction: 1 | -1) => {
    setIndex((current) =>
      Math.min(maxIndex, Math.max(0, current + direction))
    )
  }

  return (
    <section
      className="content-container pt-14 sm:pt-20"
      aria-label={REVIEWS_COPY.title}
    >
      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
        <div>
          <p className="section-kicker">{REVIEWS_COPY.title}</p>
          <h2 className="section-title mt-2">{REVIEWS_COPY.subtitle}</h2>
        </div>
        {maxIndex > 0 && (
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              aria-label={REVIEWS_COPY.previous}
              onClick={() => navigate(-1)}
              disabled={index === 0}
              className={reviewNavButtonClass()}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={REVIEWS_COPY.next}
              onClick={() => navigate(1)}
              disabled={index === maxIndex}
              className={reviewNavButtonClass()}
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {/* Mobile: three reviews, no navigation. */}
      <div className="grid gap-5 md:hidden">
        {mobileReviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>

      {/* Desktop: a sliding track that moves one card per navigation step. */}
      <div className="-mx-2.5 hidden overflow-hidden md:block">
        <div
          className="gallery-track flex"
          style={{ transform: `translateX(-${index * (100 / slots)}%)` }}
        >
          {desktopReviews.map((review) => (
            <div key={review.id} className="w-1/3 shrink-0 px-2.5">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
