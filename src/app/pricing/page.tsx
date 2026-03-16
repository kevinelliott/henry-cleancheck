import Link from "next/link"
import Nav from "@/components/Nav"
import { Check } from "lucide-react"

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "forever free",
    description: "Perfect for solo cleaners getting started",
    features: ["3 locations", "10 jobs/month", "Basic reports", "Before & after photos", "1 team member"],
    cta: "Get Started",
    ctaHref: "/dashboard",
    highlight: false,
  },
  {
    name: "Professional",
    price: "$19",
    period: "per month",
    description: "For growing cleaning businesses",
    features: ["25 locations", "Unlimited jobs", "Client portals", "Branded reports", "Up to 10 team members", "GPS timestamps", "Digital sign-offs"],
    cta: "Start Free Trial",
    ctaHref: "/dashboard",
    highlight: true,
    badge: "Most Popular",
  },
  {
    name: "Business",
    price: "$39",
    period: "per month",
    description: "For established cleaning companies",
    features: ["Unlimited locations", "Team management", "Advanced analytics", "Priority support", "Custom checklists", "Client notifications", "Export reports"],
    cta: "Get Started",
    ctaHref: "/dashboard",
    highlight: false,
  },
  {
    name: "Enterprise",
    price: "$79",
    period: "per month",
    description: "For multi-branch operations",
    features: ["Multi-branch management", "API access", "White-label branding", "Dedicated account manager", "SSO / SAML", "Custom integrations", "SLA guarantee"],
    cta: "Contact Sales",
    ctaHref: "/dashboard",
    highlight: false,
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Nav />

      <section className="pt-32 pb-24 px-4 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              No hidden fees. Cancel anytime.
            </div>
            <h1 className="text-5xl font-extrabold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Start free and scale as your business grows. Every plan includes core CleanCheck features.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-2xl p-8 flex flex-col ${
                  tier.highlight
                    ? "bg-emerald-500 text-white shadow-2xl shadow-emerald-200 border-2 border-emerald-500"
                    : "bg-white border-2 border-gray-200 hover:border-emerald-200 hover:shadow-lg transition-all"
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-teal-400 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                    {tier.badge}
                  </div>
                )}

                <div className="mb-6">
                  <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${tier.highlight ? "text-emerald-100" : "text-emerald-600"}`}>
                    {tier.name}
                  </p>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className={`text-5xl font-extrabold ${tier.highlight ? "text-white" : "text-gray-900"}`}>{tier.price}</span>
                  </div>
                  <p className={`text-sm mb-3 ${tier.highlight ? "text-emerald-200" : "text-gray-400"}`}>{tier.period}</p>
                  <p className={`text-sm ${tier.highlight ? "text-emerald-100" : "text-gray-500"}`}>{tier.description}</p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {tier.features.map((feature) => (
                    <li key={feature} className={`flex items-start gap-2.5 text-sm ${tier.highlight ? "text-emerald-50" : "text-gray-600"}`}>
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${tier.highlight ? "text-teal-300" : "text-emerald-500"}`} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.ctaHref}
                  className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                    tier.highlight
                      ? "bg-white text-emerald-600 hover:bg-emerald-50 font-bold"
                      : "border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <p className="text-gray-500 text-sm">
              All plans include a 14-day free trial. No credit card required.{" "}
              <Link href="/dashboard" className="text-emerald-600 font-medium hover:underline">
                Start free today →
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6 mt-10 text-left">
            {[
              { q: "Can I switch plans anytime?", a: "Yes. Upgrade or downgrade at any time. Changes take effect at the next billing cycle." },
              { q: "Is my data safe?", a: "All photos and data are encrypted at rest and in transit. We never share your data." },
              { q: "What happens to my data if I cancel?", a: "You can export all your data before canceling. We keep it for 30 days after cancellation." },
              { q: "Do you offer discounts for annual billing?", a: "Yes — pay annually and get 2 months free on any paid plan." },
            ].map(({ q, a }) => (
              <div key={q} className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-2">{q}</h3>
                <p className="text-gray-500 text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-gray-100 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} CleanCheck. All rights reserved.
      </footer>
    </div>
  )
}
