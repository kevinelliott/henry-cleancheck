import Link from "next/link";
import { CheckCircle, ShieldCheck, ChevronRight } from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: "$0",
    period: "forever free",
    desc: "Perfect for small teams just getting started",
    features: [
      "3 locations",
      "10 jobs per month",
      "Before/after photo capture",
      "GPS + timestamp verification",
      "Basic client report portal",
      "Email support",
    ],
    cta: "Get Started Free",
    href: "/signup",
    popular: false,
  },
  {
    name: "Professional",
    price: "$19",
    period: "per month",
    desc: "For growing cleaning businesses",
    features: [
      "25 locations",
      "Unlimited jobs",
      "Everything in Starter",
      "Branded client reports",
      "Client satisfaction dashboard",
      "Cleaner performance metrics",
      "Priority email support",
    ],
    cta: "Start 14-Day Trial",
    href: "/signup?plan=pro",
    popular: true,
  },
  {
    name: "Business",
    price: "$39",
    period: "per month",
    desc: "For established operations with teams",
    features: [
      "Unlimited locations",
      "Unlimited jobs",
      "Everything in Professional",
      "Team management & roles",
      "Advanced analytics",
      "Dispute documentation export",
      "Custom zone templates",
      "Priority support",
    ],
    cta: "Start 14-Day Trial",
    href: "/signup?plan=business",
    popular: false,
  },
  {
    name: "Enterprise",
    price: "$79",
    period: "per month",
    desc: "For multi-location franchises",
    features: [
      "Multi-branch management",
      "Everything in Business",
      "White-label reports",
      "API access",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
      "Custom contracts",
    ],
    cta: "Contact Sales",
    href: "/contact",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900">CleanCheck</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-gray-600 hover:text-gray-900 text-sm">Sign In</Link>
              <Link href="/signup" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
                Start Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-emerald-50 py-16 px-4 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Simple, Honest Pricing</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Start free and upgrade as your business grows. No surprise fees, no lock-in.
        </p>
      </div>

      {/* Plans */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border-2 p-6 flex flex-col ${
                plan.popular
                  ? "border-emerald-500 shadow-xl shadow-emerald-100"
                  : "border-gray-200"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs px-4 py-1.5 rounded-full font-semibold whitespace-nowrap">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h2>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-black text-gray-900">{plan.price}</span>
                  <span className="text-gray-400 text-sm pb-1">/{plan.period}</span>
                </div>
                <p className="text-sm text-gray-500">{plan.desc}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-gray-600">{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`w-full py-3 px-4 rounded-xl text-sm font-semibold text-center transition-colors inline-flex items-center justify-center gap-2 ${
                  plan.popular
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {plan.cta}
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: "Do I need a credit card to start?",
                a: "Nope. The Starter plan is completely free — no credit card required. Start using CleanCheck with up to 3 locations and 10 jobs per month, forever.",
              },
              {
                q: "Can cleaners use it on their phones?",
                a: "Absolutely. The cleaner portal is built mobile-first. Large touch targets, camera integration for photos, works on any smartphone browser — no app download needed.",
              },
              {
                q: "What happens if a client disputes a job?",
                a: "You'll have timestamped GPS-tagged before/after photos of every zone, a signed task checklist, and a digital signature from the client. That's ironclad documentation.",
              },
              {
                q: "Can I upgrade or downgrade anytime?",
                a: "Yes, change your plan at any time. Upgrades take effect immediately. Downgrades take effect at your next billing cycle.",
              },
            ].map((faq, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-emerald-600 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Start Protecting Your Business Today</h2>
        <p className="text-emerald-100 mb-8">Free forever for small teams. No credit card required.</p>
        <Link href="/signup" className="bg-white text-emerald-700 px-10 py-4 rounded-xl text-lg font-bold hover:bg-emerald-50 transition-colors inline-flex items-center gap-2">
          Get Started Free <ChevronRight className="w-5 h-5" />
        </Link>
      </section>
    </div>
  );
}
