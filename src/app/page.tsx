import Link from "next/link";
import {
  ShieldCheck,
  Camera,
  MapPin,
  Clock,
  Star,
  CheckCircle,
  AlertTriangle,
  Users,
  FileText,
  Zap,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900">CleanCheck</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-gray-600 hover:text-gray-900 text-sm">Features</Link>
              <Link href="#how-it-works" className="text-gray-600 hover:text-gray-900 text-sm">How It Works</Link>
              <Link href="/pricing" className="text-gray-600 hover:text-gray-900 text-sm">Pricing</Link>
              <Link href="/login" className="text-gray-600 hover:text-gray-900 text-sm">Sign In</Link>
              <Link href="/signup" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
                Start Free
              </Link>
            </div>
            <Link href="/signup" className="md:hidden bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-b from-emerald-50 to-white pt-20 pb-24 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <AlertTriangle className="w-4 h-4" />
            The average cleaning dispute costs $340 in lost revenue
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
            Stop Losing Clients to<br />
            <span className="text-emerald-600">&ldquo;You Didn&apos;t Clean That&rdquo;</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            CleanCheck gives your cleaning crew a photo-verified workflow — before and after every zone, GPS timestamped — so you have bulletproof evidence when clients dispute work.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup" className="bg-emerald-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center justify-center gap-2">
              Start Free — No Credit Card
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link href="#how-it-works" className="bg-white border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:border-gray-300 transition-colors">
              See How It Works
            </Link>
          </div>
          <p className="text-sm text-gray-400 mt-4">Free forever for small teams • No credit card required</p>
        </div>
      </section>

      {/* Pain Points */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Sound familiar?</h2>
          <p className="text-center text-gray-500 mb-12">These are the exact problems CleanCheck eliminates</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <AlertTriangle className="w-6 h-6 text-red-500" />,
                title: "\"The bathroom wasn't cleaned\"",
                desc: "Client refuses to pay. You have no proof. Your cleaner says they did it. He-said she-said. You lose.",
              },
              {
                icon: <FileText className="w-6 h-6 text-orange-500" />,
                title: "\"That wasn't in the checklist\"",
                desc: "Scope creep disputes cost you hours of back-and-forth. No documented checklist = no winning argument.",
              },
              {
                icon: <Star className="w-6 h-6 text-yellow-500" />,
                title: "\"I'm leaving a 1-star review\"",
                desc: "A frustrated client goes public before you can respond. One bad review costs you 10 new clients.",
              },
            ].map((pain, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-4">
                  {pain.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{pain.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{pain.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">How CleanCheck Works</h2>
          <p className="text-center text-gray-500 mb-16 max-w-2xl mx-auto">Three roles, one seamless proof-of-work system</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                role: "Company",
                title: "Create Location Checklists",
                desc: "Set up your cleaning locations with zone-specific task lists. Kitchen, bathroom, bedroom — each zone gets its own required checklist.",
                items: ["Add locations & zones", "Define required tasks per zone", "Assign cleaners to jobs"],
              },
              {
                step: "02",
                role: "Cleaner",
                title: "Complete Inspections on Mobile",
                desc: "Cleaners get a unique link. They MUST take before AND after photos of every zone before they can submit. GPS + timestamp auto-captured.",
                items: ["Before photo required first", "Complete task checklist", "After photo required to unlock submit"],
              },
              {
                step: "03",
                role: "Client",
                title: "Review & Sign Off",
                desc: "Clients get a review link showing before/after comparisons, timestamps, and exactly what was done. They rate and digitally sign off.",
                items: ["Before/after photo comparison", "Task completion proof", "Digital sign-off + rating"],
              },
            ].map((step, i) => (
              <div key={i} className="relative">
                <div className="text-6xl font-black text-emerald-100 mb-4">{step.step}</div>
                <div className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide mb-3">
                  {step.role}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 text-sm mb-4 leading-relaxed">{step.desc}</p>
                <ul className="space-y-2">
                  {step.items.map((item, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-emerald-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Everything You Need to Protect Your Business</h2>
          <p className="text-center text-gray-500 mb-16">Built specifically for cleaning companies tired of disputes</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Camera className="w-5 h-5" />, title: "Forced Before/After Photos", desc: "Cleaners CANNOT submit without taking both before and after photos of every zone. No workarounds." },
              { icon: <MapPin className="w-5 h-5" />, title: "GPS Verification", desc: "Every photo is tagged with GPS coordinates and timestamp proving your cleaner was physically there." },
              { icon: <Clock className="w-5 h-5" />, title: "Time-Stamped Evidence", desc: "Every action logged with timestamps. Know exactly when each zone was started and completed." },
              { icon: <FileText className="w-5 h-5" />, title: "Zone-by-Zone Checklists", desc: "Custom task lists per zone. Kitchen has different requirements than bathroom. All documented." },
              { icon: <Star className="w-5 h-5" />, title: "Client Satisfaction Ratings", desc: "Clients rate each zone 1-5 stars. Spot problem cleaners and locations before they cost you clients." },
              { icon: <ShieldCheck className="w-5 h-5" />, title: "Digital Sign-Off", desc: "Both cleaners and clients sign digitally with legal name and timestamp. Dispute-proof documentation." },
              { icon: <Users className="w-5 h-5" />, title: "Team Management", desc: "Manage your cleaning crew, assign jobs, and track performance all in one dashboard." },
              { icon: <Zap className="w-5 h-5" />, title: "Instant Client Reports", desc: "Beautiful before/after reports sent to clients automatically. Look professional, prove your work." },
              { icon: <AlertTriangle className="w-5 h-5" />, title: "Dispute Resolution", desc: "When a client disputes, you have photo evidence, GPS proof, timestamps, and digital signatures." },
            ].map((feat, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{feat.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Cleaning Companies Love CleanCheck</h2>
          <p className="text-center text-gray-500 mb-12">Join 500+ companies that stopped losing money to disputes</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "We had a client threaten a chargeback claiming we 'didn't clean the kitchen.' I pulled up the before/after photos in 30 seconds. Case closed. Client apologized.",
                name: "Maria S.",
                role: "Owner, Sparkle Clean Services",
                rating: 5,
              },
              {
                quote: "My cleaners actually love it — it protects THEM too. No more accusations. They show the photos and the dispute is over before it starts.",
                name: "James T.",
                role: "Operations Manager, ProClean Commercial",
                rating: 5,
              },
              {
                quote: "We went from 3-4 disputes per month to zero in the first 60 days. The ROI paid for itself in the first week.",
                name: "Sandra K.",
                role: "Founder, Pristine Residential Cleaning",
                rating: 5,
              },
            ].map((t, i) => (
              <div key={i} className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, Honest Pricing</h2>
          <p className="text-gray-500 mb-8">Start free. Upgrade when you grow.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { name: "Starter", price: "$0", desc: "3 locations, 10 jobs/mo" },
              { name: "Professional", price: "$19", desc: "25 locations, unlimited jobs", popular: true },
              { name: "Business", price: "$39", desc: "Unlimited + analytics" },
              { name: "Enterprise", price: "$79", desc: "Multi-branch + white-label" },
            ].map((plan, i) => (
              <div key={i} className={`bg-white p-6 rounded-2xl border-2 ${plan.popular ? "border-emerald-500 shadow-lg shadow-emerald-100" : "border-gray-200"} relative`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                    Most Popular
                  </div>
                )}
                <p className="font-bold text-gray-900 mb-1">{plan.name}</p>
                <p className="text-2xl font-black text-gray-900">{plan.price}<span className="text-sm font-normal text-gray-400">/mo</span></p>
                <p className="text-xs text-gray-500 mt-2">{plan.desc}</p>
              </div>
            ))}
          </div>
          <Link href="/pricing" className="inline-flex items-center gap-2 text-emerald-600 font-semibold hover:text-emerald-700">
            View full pricing details <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-emerald-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">Ready to Stop the Disputes?</h2>
          <p className="text-emerald-100 text-lg mb-8">Set up your first location in under 5 minutes. Free forever for small teams.</p>
          <Link href="/signup" className="bg-white text-emerald-700 px-10 py-4 rounded-xl text-lg font-bold hover:bg-emerald-50 transition-colors inline-flex items-center gap-2">
            Start Free Today
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                <span className="text-white font-bold text-lg">CleanCheck</span>
              </div>
              <p className="text-sm max-w-xs">Photo-verified proof of work for cleaning companies. Stop disputes before they start.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
              <div>
                <p className="text-white font-semibold mb-3">Product</p>
                <ul className="space-y-2">
                  <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                  <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                  <li><Link href="#how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-white font-semibold mb-3">Company</p>
                <ul className="space-y-2">
                  <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                  <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                  <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-white font-semibold mb-3">Legal</p>
                <ul className="space-y-2">
                  <li><Link href="#" className="hover:text-white transition-colors">Privacy</Link></li>
                  <li><Link href="#" className="hover:text-white transition-colors">Terms</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-10 pt-6 text-sm text-center">
            © {new Date().getFullYear()} CleanCheck. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
