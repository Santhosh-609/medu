import { InstagramIcon, YoutubeIcon } from "@/components/icons"

import FooterWordmark from "@/components/storefront/footer-wordmark"
import NewsletterForm from "@/components/storefront/newsletter-form"
import { CONTACT_INFO } from "@/lib/contact"
import { useAsyncData } from "@/lib/use-async"
import { STORE_NAME } from "@/lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { listCategories } from "@lib/data/categories"

const HELP = [
  { label: "Contact Us", href: "/contact" },
  { label: "Track Your Order", href: "/account/orders" },
  { label: "About Us", href: "/about" },
  { label: "Store", href: "/shop" },
]

const POLICIES = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Shipping Policy", href: "/shipping" },
  { label: "Return & Refund Policy", href: "/returns" },
]

async function loadFooter() {
  let categories: Awaited<ReturnType<typeof listCategories>> = []
  try {
    categories = await listCategories({ fields: "id,name,handle" })
  } catch {
    categories = []
  }

  return { categories }
}

export default function Footer() {
  const { data } = useAsyncData(() => loadFooter(), [])

  if (data === undefined) {
    return null
  }

  const { categories } = data

  return (
    <footer className="relative mt-16 overflow-hidden bg-black text-white sm:mt-24">
      <div className="content-container grid gap-10 pb-14 pt-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:pb-20 lg:pt-20">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[28px]">
            Subscribe to Newsletter
          </h2>
          <p className="mb-5 mt-3 text-sm text-white/60">
            Be the first to know about new products, events, and sales.
          </p>
          <NewsletterForm />
        </div>

        <div>
          <h3 className="mb-4 font-body text-base font-bold">Help &amp; Support</h3>
          <ul className="space-y-3 text-sm text-white/70">
            {HELP.map((link) => (
              <li key={link.href}>
                <LocalizedClientLink href={link.href} className="hover:text-white">
                  {link.label}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-body text-base font-bold">Terms &amp; Policies</h3>
          <ul className="space-y-3 text-sm text-white/70">
            {POLICIES.map((link) => (
              <li key={link.href}>
                <LocalizedClientLink href={link.href} className="hover:text-white">
                  {link.label}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-body text-base font-bold">Customer Care</h3>
          <p className="text-sm text-white/70">
            <a href={CONTACT_INFO.phoneHref} className="hover:text-white">
              {CONTACT_INFO.phoneDisplay}
            </a>
          </p>
          <p className="mb-5 text-sm text-white/70">
            <a href={CONTACT_INFO.emailHref} className="hover:text-white">
              {CONTACT_INFO.email}
            </a>
          </p>
          <div className="flex gap-3">
            <a
              href="https://instagram.com"
              aria-label="Instagram"
              className="flex size-11 items-center justify-center rounded-circle border border-white/20 transition-colors hover:bg-white hover:text-black"
            >
              <InstagramIcon className="size-5" />
            </a>
            <a
              href="https://youtube.com"
              aria-label="YouTube"
              className="flex size-11 items-center justify-center rounded-circle border border-white/20 transition-colors hover:bg-white hover:text-black"
            >
              <YoutubeIcon className="size-5" />
            </a>
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="content-container border-t border-white/10 py-6">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/40">
            Popular categories
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
            {categories.slice(0, 8).map((category) => (
              <LocalizedClientLink
                key={category.id}
                href={`/categories/${category.handle}`}
                className="hover:text-white"
              >
                {category.name}
              </LocalizedClientLink>
            ))}
          </div>
        </div>
      )}

      <div className="content-container border-t border-white/10 py-6 text-center text-xs text-white/50 sm:text-left">
        © {STORE_NAME} {new Date().getFullYear()}. All Rights Reserved.
      </div>

      <div className="overflow-hidden">
        <FooterWordmark />
      </div>
    </footer>
  )
}
