/**
 * Customer reviews sourced from the Scaper Choice Google Maps listing.
 *
 * Source: https://maps.app.goo.gl/xiVMW12Zi37TTWJ96
 *
 * Google only exposes a handful of reviews without a signed-in session, so the
 * verified five-star reviews are kept here in one place. Refresh this list
 * from the Maps place without touching any UI code.
 */
import { buttonVariants } from "@/components/ui"
import { cn } from "@/lib/cn"

export type StoreReview = {
  id: string
  name: string
  avatar: string
  rating: number
  text: string
  profile: string
}

/** Maps serves tiny avatars by default; request a crisper size for the UI. */
function mapAvatar(url: string, size = 96) {
  return url.replace(/w\d+-h\d+/, `w${size}-h${size}`)
}

const LISTING_REVIEWS: StoreReview[] = [
  {
    id: "hesley-stalin",
    name: "hesley stalin",
    avatar: mapAvatar(
      "https://lh3.googleusercontent.com/a/ACg8ocL5z5xz6ctvkMKCnZ_L0i0k-65Wf-y3EKKAHF-tBssM0aQXfQ=w36-h36-p-rp-mo-br100"
    ),
    rating: 5,
    text: "We planned to set up a beautiful planted aquarium at home. After a disappointing experience elsewhere, we approached Scaper Choice. Venkatesh patiently listened, inspected our tank and, within a week, completed the entire setup — and taught us how to maintain it on our own. Today we are extremely happy with our beautiful planted aquarium.",
    profile:
      "https://www.google.com/maps/contrib/113685260962258049652/reviews?hl=en",
  },
  {
    id: "anburaj",
    name: "Anburaj",
    avatar: mapAvatar(
      "https://lh3.googleusercontent.com/a/ACg8ocJrPD2ZKmEZBEZVVVfYvrJx-LxnDmFYsjYQLv3-AzkWIGO68i_F=w36-h36-p-rp-mo-ba12-br100"
    ),
    rating: 5,
    text: "One of the best places in Coimbatore for planted aquarium enthusiasts! Scaper Choice has a great collection of aquarium plants, aquascaping accessories, hardscape materials and other essentials. The quality is really good and the owner is very knowledgeable, guiding you based on your tank setup. Highly recommended!",
    profile:
      "https://www.google.com/maps/contrib/115679529661991476519/reviews?hl=en",
  },
  {
    id: "tiziano-cyril",
    name: "Tiziano Cyril",
    avatar: mapAvatar(
      "https://lh3.googleusercontent.com/a-/ALV-UjUDF-48pPuO4sOHZVxQnt9F2Hz6Wrb5VdLRWSIrsJYYoZy7ZesX=w36-h36-p-rp-mo-br100"
    ),
    rating: 5,
    text: "One of the best places for anyone passionate about planted aquariums and aquascaping! The owner's knowledge and passion really stand out — from aquatic plants and CO₂ to lighting, fertilizers and maintaining a healthy aquarium. He doesn't just sell products; he genuinely understands the hobby and guides you with the right advice. Highly recommended!",
    profile:
      "https://www.google.com/maps/contrib/115497598892643360528/reviews?hl=en",
  },
  {
    id: "kishore-dhamo",
    name: "Kishore dhamo",
    avatar: mapAvatar(
      "https://lh3.googleusercontent.com/a-/ALV-UjVQ8-sqZNjbiD-FwNYjvJ8jw67iPhn-x8I-qJOlGF7e4U9PN4PN=w36-h36-p-rp-mo-br100"
    ),
    rating: 5,
    text: "Such a lovely place with a beautiful variety of aquariums, terrariums, aquatic plants, and more! The owner is incredibly sweet, knowledgeable, and always so helpful in guiding you with the right choices. You can really see the passion and care he has for what he does. Definitely a great place for anyone who loves aquariums and terrariums!",
    profile:
      "https://www.google.com/maps/contrib/104285102019371226344/reviews?hl=en",
  },
  {
    id: "benjamin-joel",
    name: "Benjamin Joel",
    avatar: mapAvatar(
      "https://lh3.googleusercontent.com/a-/ALV-UjU_ddlQ5r7v5QgyUnGpFUnMF2hwx-uwWaBvyDdVS16pAUmBKf8=w36-h36-p-rp-mo-br100"
    ),
    rating: 5,
    text: "One of the best experiences I've had buying aquarium gear! I ordered a Chihiros Slim 45 light, and the packaging was phenomenal — super safe, secure and clearly done with care. Even before I bought anything, the owner took the time to talk to me like a friend and shared an incredible amount of knowledge. It's rare to find someone so passionate and helpful without any pushy sales pressure. Highly recommend Scaper Choice to all hobbyists, beginner or pro!",
    profile:
      "https://www.google.com/maps/contrib/115110653409613376303/reviews?hl=en",
  },
]

/** Only five-star reviews are shown on the storefront. */
export const REVIEWS: StoreReview[] = LISTING_REVIEWS.filter(
  (review) => review.rating === 5
)

export const REVIEWS_COPY = {
  title: "Reviews",
  subtitle: "Loved by planted-tank hobbyists",
  ratingLabel: "5 out of 5 stars",
  sourceLabel: "Google review",
  previous: "Previous review",
  next: "Next review",
} as const

/** How many reviews the desktop carousel holds and shows at once. */
export const DESKTOP_REVIEW_LIMIT = 10
export const MOBILE_REVIEW_LIMIT = 3
export const DESKTOP_REVIEW_SLOTS = 3

/** The same shared button primitive and circular treatment as other rails. */
export function reviewNavButtonClass() {
  return cn(
    buttonVariants({
      variant: "outline",
      size: "icon",
      shape: "pill",
      className: "shadow-key",
    })
  )
}

/** Card copy uses the same body font and ink tokens as the other sections. */
export function reviewTextClass() {
  return cn("line-clamp-5 font-body text-sm leading-7 text-ink-2")
}

export function reviewNameClass() {
  return cn("block truncate font-body text-sm font-bold text-ink")
}

export function reviewSourceClass() {
  return cn("block font-body text-[11px] text-slate")
}
