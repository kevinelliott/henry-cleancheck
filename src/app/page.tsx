import Link from "next/link"
import Nav from "@/components/Nav"
import { Camera, MapPin, PenLine } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Nav />

      {/* Hero */}
      <section className="pt-32 pb-24 px-4 bg-gradient-to-br from-emerald-50 via-teal-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            Trusted by 2,000+ cleaning professionals
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Stop Losing Clients to<br />
            <span className="text-emerald-500">&ldquo;You Didn&apos;t Clean That&rdquo;</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            CleanCheck gives your team ironclad proof of every job — timestamped photos, GPS verification, and digital sign-offs that protect your reputation and get you paid.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white text-lg font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-emerald-200 transition-all"
            >
              Start Free — No Credit Card
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center justify-center border-2 border-gray-200 hover:border-emerald-300 text-gray-700 text-lg font-semibold px-8 py-4 rounded-xl transition-all"
            >
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything You Need to Prove the Work</h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">Three tools that eliminate disputes and build unshakeable client trust.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all">
              <div className="w-14 h-14 bg-emerald-100 group-hover:bg-emerald-500 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <Camera className="w-7 h-7 text-emerald-500 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Before &amp; After Photos</h3>
              <p className="text-gray-500 leading-relaxed">
                Capture side-by-side proof for every room and surface. Clients see exactly what was done — disputes disappear before they start.
              </p>
            </div>
            {/* Feature 2 */}
            <div className="group p-8 rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-lg transition-all">
              <div className="w-14 h-14 bg-teal-100 group-hover:bg-teal-500 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <MapPin className="w-7 h-7 text-teal-500 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">GPS Timestamps</h3>
              <p className="text-gray-500 leading-relaxed">
                Every photo is geo-tagged and time-stamped automatically. Prove your team was on-site, on time, every single visit.
              </p>
            </div>
            {/* Feature 3 */}
            <div className="group p-8 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all">
              <div className="w-14 h-14 bg-emerald-100 group-hover:bg-emerald-500 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <PenLine className="w-7 h-7 text-emerald-500 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Digital Sign-offs</h3>
              <p className="text-gray-500 leading-relaxed">
                Clients sign directly from their phone when satisfied. Instant confirmation, no paperwork, and a clear paper trail for invoicing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-lg text-gray-500">Start free. Upgrade when you&apos;re ready.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Free */}
            <div className="p-8 rounded-2xl border-2 border-gray-200 bg-white">
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Free</p>
              <p className="text-5xl font-extrabold text-gray-900 mb-1">$0</p>
              <p className="text-gray-400 text-sm mb-8">Forever free</p>
              <ul className="space-y-3 text-gray-600 text-sm mb-10">
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Up to 5 jobs/month</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Before &amp; after photos</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> 1 team member</li>
              </ul>
              <Link href="/dashboard" className="block text-center border-2 border-gray-200 hover:border-emerald-300 text-gray-700 font-semibold py-3 rounded-xl transition-all">
                Get Started
              </Link>
            </div>
            {/* Pro */}
            <div className="p-8 rounded-2xl border-2 border-emerald-500 bg-emerald-500 text-white relative shadow-xl shadow-emerald-100">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-teal-400 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">Most Popular</div>
              <p className="text-sm font-semibold text-emerald-100 uppercase tracking-wider mb-2">Pro</p>
              <p className="text-5xl font-extrabold mb-1">$19</p>
              <p className="text-emerald-200 text-sm mb-8">per month</p>
              <ul className="space-y-3 text-emerald-50 text-sm mb-10">
                <li className="flex items-center gap-2"><span className="font-bold">✓</span> Unlimited jobs</li>
                <li className="flex items-center gap-2"><span className="font-bold">✓</span> GPS timestamps</li>
                <li className="flex items-center gap-2"><span className="font-bold">✓</span> Digital sign-offs</li>
                <li className="flex items-center gap-2"><span className="font-bold">✓</span> Up to 5 team members</li>
              </ul>
              <Link href="/dashboard" className="block text-center bg-white text-emerald-600 font-bold py-3 rounded-xl hover:bg-emerald-50 transition-all">
                Start Pro Trial
              </Link>
            </div>
            {/* Business */}
            <div className="p-8 rounded-2xl border-2 border-gray-200 bg-white">
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Business</p>
              <p className="text-5xl font-extrabold text-gray-900 mb-1">$39</p>
              <p className="text-gray-400 text-sm mb-8">per month</p>
              <ul className="space-y-3 text-gray-600 text-sm mb-10">
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Everything in Pro</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Unlimited team members</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Client portal access</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500 font-bold">✓</span> Priority support</li>
              </ul>
              <Link href="/dashboard" className="block text-center border-2 border-gray-200 hover:border-emerald-300 text-gray-700 font-semibold py-3 rounded-xl transition-all">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-emerald-500">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to protect your business?</h2>
          <p className="text-emerald-100 text-lg mb-10">Join thousands of cleaning professionals who never lose a dispute.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center bg-white text-emerald-600 text-lg font-bold px-10 py-4 rounded-xl hover:bg-emerald-50 shadow-lg transition-all"
          >
            Go to Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-100 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} CleanCheck. All rights reserved.
      </footer>
    </div>
  )
}
