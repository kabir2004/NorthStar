import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Rocket,
  PiggyBank,
  Shield,
  ArrowRight,
  Lock,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import NorthStarLogo from '@/public/northstarwhite.png';
import NorthStarLogoDark from '@/public/northstardark.png';

const tileClass = 'rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 p-6 sm:p-8';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function LandingPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 flex flex-col dark:text-neutral-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-neutral-100 dark:bg-neutral-950">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src={NorthStarLogo} alt="NorthStar" className="h-8 w-8 object-contain dark:hidden" />
            <img src={NorthStarLogoDark} alt="NorthStar" className="h-8 w-8 object-contain hidden dark:block" />
            <span className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">NorthStar</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <button type="button" onClick={() => scrollTo('invest')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Invest</button>
            <button type="button" onClick={() => scrollTo('venture')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Venture</button>
            <button type="button" onClick={() => scrollTo('plan')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Plan</button>
            <button type="button" onClick={() => scrollTo('security')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Security</button>
            <button type="button" onClick={() => scrollTo('pricing')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Pricing</button>
            <button type="button" onClick={() => scrollTo('who-we-are')} className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Who we are</button>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Log in</Link>
            <Button asChild className="rounded-lg bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-50 dark:text-neutral-900 dark:hover:bg-neutral-200 font-medium">
              <Link to="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Full-screen hero — first thing user sees */}
      <section className="min-h-[calc(100vh-4rem)] flex flex-1 items-center justify-center px-4 sm:px-8">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center justify-center text-center w-full max-w-4xl"
        >
          <motion.h1
            variants={item}
            className="text-5xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-6xl md:text-7xl lg:text-8xl"
          >
            Invest. Venture. Plan.
          </motion.h1>
          <motion.div
            variants={item}
            className="mt-12 sm:mt-16 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 sm:gap-6"
          >
            <Link
              to="/register"
              className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 transition-colors duration-150"
            >
              Open your account
            </Link>
            <Link
              to="/login"
              className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 transition-colors duration-150"
            >
              Log in
            </Link>
            <Link
              to="/register?venture=1"
              className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 transition-colors duration-150"
            >
              Explore Venture access
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 space-y-6">
          {/* Product pillars — 3 tiles, stacked and informational */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section id="invest" className={`scroll-mt-24 ${tileClass} flex flex-col`}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Invest</h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Hold and track TFSA, RRSP, FHSA, and non-registered accounts in one place. View holdings, performance, and contributions with statements and export-ready reporting.
              </p>
              <Link to="/register" className="mt-6 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 w-fit transition-colors">
                Start investing
              </Link>
            </section>

            <section id="venture" className={`scroll-mt-24 ${tileClass} flex flex-col`}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                <Rocket className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Venture</h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Allocate to private companies and track venture positions in a dedicated account. Seed to growth-stage; commitments, documents, and valuations in one place. Long-term, illiquid capital.
              </p>
              <Link to="/register?venture=1" className="mt-6 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 w-fit transition-colors">
                Explore Venture
              </Link>
            </section>

            <section id="plan" className={`scroll-mt-24 ${tileClass} flex flex-col`}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                <PiggyBank className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Plan</h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Track spending by category, set budgets, and run reports. Automation rules keep classification consistent. Export for month-end and tax season.
              </p>
              <Link to="/register" className="mt-6 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 w-fit transition-colors">
                Build your plan
              </Link>
            </section>
          </div>

          {/* Core promise — no border, extra padding */}
          <section className="py-12 sm:py-16 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl lg:text-4xl">
              One platform. Every account type. One view.
            </h2>
          </section>

          {/* What you get — capabilities + account types */}
          <section className="pt-12 sm:pt-16 pb-16 sm:pb-24">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 text-center">
              Capabilities
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
              {[
                'Unified view of all accounts and asset classes',
                'Public + private tracking in one dashboard',
                'Spending intelligence with categories and trends',
                'Statements + PDF export for records and advisors',
                'Automation rules for workflows and reporting',
              ].map((c, i) => (
                <li key={i} className="flex items-start gap-3 text-neutral-600 dark:text-neutral-400">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-sm leading-relaxed">{c}</span>
                </li>
              ))}
            </ul>
            <div className="mt-12 pt-10 border-t border-neutral-200 dark:border-neutral-800">
              <p className="text-center text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
                Account types
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['TFSA', 'RRSP', 'FHSA', 'Non-registered', 'Venture'].map((type) => (
                  <span
                    key={type}
                    className="inline-flex items-center rounded-md bg-neutral-100 dark:bg-neutral-800/80 px-3 py-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Venture — no border, centered, bigger */}
          <section className="py-12 sm:py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-4xl lg:text-5xl">
              Venture, without the chaos
            </h2>
            <Link
              to="/register?venture=1"
              className="mt-8 inline-block text-base font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 transition-colors"
            >
              Request venture access
            </Link>
          </section>

          {/* Security tile */}
          <section id="security" className={`scroll-mt-24 ${tileClass}`}>
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
              Built for trust
            </h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                  <Shield className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-50">Secure</p>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Industry-standard encryption and secure authentication to protect your information.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                  <FileText className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-50">Reporting</p>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Statements, transaction history, and PDF export for your records and your advisors.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                  <Lock className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-50">Control</p>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">You own your data—full visibility, clean exports, and clear permissions.</p>
                </div>
              </div>
            </div>
            <Button asChild variant="outline" className="mt-10 rounded-lg border-neutral-300 dark:border-neutral-700">
              <Link to="/register">See security</Link>
            </Button>
          </section>

          {/* Pricing — no border, centered, bigger */}
          <section id="pricing" className="scroll-mt-24 py-12 sm:py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-4xl lg:text-5xl">
              No minimums. No noise.
            </h2>
            <Link
              to="/register"
              className="mt-8 inline-block text-base font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-50 hover:underline underline-offset-4 transition-colors"
            >
              Open your account
            </Link>
          </section>

          {/* Who we are — logo, name and info in big bordered box */}
          <section id="who-we-are" className="scroll-mt-24 py-12 sm:py-16">
            <div className="flex justify-center px-4">
              <div className="flex flex-col items-center p-8 sm:p-12 md:p-16 w-full max-w-2xl text-center">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:h-32 sm:w-32 md:h-40 md:w-40">
                  <img src={NorthStarLogo} alt="" className="h-full w-full object-contain object-center dark:hidden" />
                  <img src={NorthStarLogoDark} alt="" className="absolute inset-0 h-full w-full object-contain object-center opacity-0 dark:opacity-100" aria-hidden />
                </div>
                <h2 className="mt-8 text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl md:text-4xl">
                  NorthStar
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg">
                  NorthStar is a financial platform that unifies investing, venture allocation, and everyday planning in one place. We serve investors and savers holding registered accounts—TFSA, RRSP, FHSA—alongside non-registered and venture portfolios.
                </p>
              </div>
            </div>
          </section>

                  </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-12 bg-neutral-100 dark:bg-neutral-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <img src={NorthStarLogo} alt="" className="h-6 w-6 object-contain dark:hidden" />
              <img src={NorthStarLogoDark} alt="" className="h-6 w-6 object-contain hidden dark:block" />
              <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">NorthStar</span>
            </div>
            <div className="flex items-center gap-6">
              <Link to="/login" className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Log in</Link>
              <Link to="/register" className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Sign up</Link>
              <button type="button" onClick={() => scrollTo('security')} className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Security</button>
              <a href="mailto:support@northstar.app" className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Support</a>
              <Link to="/legal" className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors">Legal</Link>
            </div>
          </div>
          <p className="mt-8 text-xs text-neutral-500 dark:text-neutral-400">
            © {new Date().getFullYear()} NorthStar. All rights reserved.
          </p>
          <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400 max-w-2xl">
            Investing involves risk. Venture investing is higher risk and less liquid. Past performance is not indicative of future results.
          </p>
        </div>
      </footer>
    </div>
  );
}
