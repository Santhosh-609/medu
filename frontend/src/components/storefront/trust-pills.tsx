import { BadgeCheck, HeartHandshake, ShieldCheck, Sparkles, Truck } from "lucide-react"

const PILLS = [
  { label: "Authorised dealer", icon: BadgeCheck },
  { label: "Official brand warranty", icon: ShieldCheck },
  { label: "Free shipping over ₹999", icon: Truck },
  { label: "Easy EMI options", icon: Sparkles },
  { label: "35+ years of trust", icon: HeartHandshake },
] as const

export default function TrustPills() {
  return (
    <section className="content-container flex flex-wrap justify-center gap-3 pb-4 pt-6 sm:gap-4 sm:pt-8">
      {PILLS.map(({ label, icon: Icon }) => (
        <span key={label} className="trust-pill">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-circle bg-surface shadow-key">
            <Icon className="size-[15px] text-blue" aria-hidden />
          </span>
          {label}
        </span>
      ))}
    </section>
  )
}
