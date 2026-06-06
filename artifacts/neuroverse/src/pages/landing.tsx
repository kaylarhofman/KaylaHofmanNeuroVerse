import { Link } from "wouter";
import { useState } from "react";
import {
  Brain, Mic, Footprints, MousePointerClick, Dna,
  FileText, Share2, TrendingUp, Shield, Zap, Menu, X,
  Play, ChevronRight, CheckCircle2, Activity
} from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-teal/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={`${basePath}/logo.svg`} alt="NeuroVerse Logo" className="h-10 w-10 object-contain" />
          <div>
            <span className="font-bold text-lg text-gray-900">NeuroVerse</span>
            <div className="text-[9px] tracking-widest text-teal uppercase font-medium -mt-0.5">Brain Health</div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <a href="#how-it-works" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">How It Works</a>
          <a href="#features" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">Features</a>
          <a href="#about" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">About</a>
          <Link href="/sign-in" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">Sign In</Link>
          <Link href="/sign-up" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-teal/90 transition-all shadow-sm">
            Get Started
          </Link>
        </nav>

        <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(o => !o)}>
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-teal/10 px-6 py-4 flex flex-col gap-4">
          <a href="#how-it-works" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="#features" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#about" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>About</a>
          <Link href="/sign-in" className="text-sm text-gray-600 hover:text-teal font-medium">Sign In</Link>
          <Link href="/sign-up" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold w-fit">Get Started</Link>
        </div>
      )}
    </header>
  );
}

function HeroSection() {
  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-white via-teal/5 to-pink/10 pt-20">
      {/* Blob decorations */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-teal/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-pink/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left column */}
        <div>
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Activity className="w-3.5 h-3.5" />
            Neurological Health Monitoring
          </div>
          <h1 className="font-playfair text-5xl md:text-6xl font-bold leading-tight text-gray-900 mb-6">
            Track your brain health with{" "}
            <span className="text-teal">precision</span> and{" "}
            <span className="text-pink">care.</span>
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed mb-8">
            NeuroVerse delivers science-backed assessments for individuals at genetic risk for neurological disorders.
            Monitor trends, receive AI-powered insights, and share results with your physician — all in a private, secure space.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/sign-up" className="flex items-center justify-center gap-2 bg-teal text-white px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/90 transition-all shadow-lg hover:shadow-xl">
              Begin Your Assessment <ChevronRight className="w-4 h-4" />
            </Link>
            <a href="#how-it-works" className="flex items-center justify-center gap-2 border-2 border-teal/30 text-teal px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/5 transition-all">
              How It Works
            </a>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-12">
            <div>
              <div className="text-3xl font-bold text-teal">5</div>
              <div className="text-sm text-gray-500 mt-1">Evaluations</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-pink">AI</div>
              <div className="text-sm text-gray-500 mt-1">Powered Analysis</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-teal">100%</div>
              <div className="text-sm text-gray-500 mt-1">Private & Secure</div>
            </div>
          </div>
        </div>

        {/* Right column — Intro card */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-4 bg-gradient-to-br from-teal/20 to-pink/20 rounded-3xl blur-2xl" />
            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-teal/10">
              {/* Video-style header */}
              <div className="relative bg-gradient-to-br from-teal/80 to-pink/60 aspect-video flex items-center justify-center">
                {/* Animated neural network */}
                <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 225">
                  {[
                    [80,60],[200,45],[320,60],[60,112],[140,100],[200,112],[260,100],[340,112],[80,165],[200,178],[320,165]
                  ].map(([cx,cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="5" fill="white" />
                  ))}
                  {[
                    [80,60,200,45],[200,45,320,60],[80,60,60,112],[80,60,140,100],[200,45,200,112],
                    [200,45,260,100],[320,60,340,112],[320,60,260,100],[60,112,80,165],[140,100,80,165],
                    [200,112,200,178],[260,100,320,165],[340,112,320,165],[140,100,200,112],[260,100,200,112]
                  ].map(([x1,y1,x2,y2], i) => (
                    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="1" />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <img src={`${basePath}/logo.svg`} className="w-16 h-16 object-contain mb-2 opacity-80" alt="" />
                  <p className="text-white/80 text-sm font-medium tracking-wide">NeuroVerse Introduction</p>
                </div>
                <Link href="/sign-up" className="relative z-10 w-16 h-16 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110 group">
                  <Play className="w-6 h-6 text-teal ml-1 group-hover:scale-110 transition-transform" />
                </Link>
              </div>

              {/* Card info */}
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-1">NeuroVerse 2.0</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  Complete 5 interactive evaluations and receive a comprehensive neurological risk report in minutes.
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <span className="text-xs text-teal font-medium bg-teal/10 px-3 py-1 rounded-full">5 Modules</span>
                  <span className="text-xs text-gray-400">~15 min total</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full fill-white">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
        </svg>
      </div>
    </section>
  );
}

const steps = [
  { num: "01", title: "Create Your Account", desc: "Sign up securely in seconds. Your data is encrypted and private — only you can access it.", icon: Shield },
  { num: "02", title: "Complete 5 Evaluations", desc: "Work through voice, mobility, reaction time, memory recall, and genetic risk factor modules at your own pace.", icon: Brain },
  { num: "03", title: "Receive Your Report", desc: "Get an AI-analyzed comprehensive report with personalized risk scores, charts, and actionable recommendations.", icon: FileText },
  { num: "04", title: "Share With Your Physician", desc: "Export as PDF or CSV, or share a secure link directly with your healthcare provider.", icon: Share2 },
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-pink/10 text-pink px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            Simple Process
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            From sign-up to full report in four straightforward steps.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(({ num, title, desc, icon: Icon }) => (
            <div key={num} className="relative group">
              <div className="bg-gradient-to-br from-teal/5 to-pink/5 rounded-2xl p-6 h-full border border-teal/10 hover:border-teal/30 hover:shadow-lg transition-all">
                <div className="text-5xl font-bold text-teal/15 font-playfair mb-4 leading-none">{num}</div>
                <div className="w-10 h-10 bg-teal/10 text-teal rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const assessmentModules = [
  { icon: Mic, title: "Voice & Speech", desc: "Read a passage aloud. AI analyzes clarity and tone to detect early vocal biomarkers associated with neurological change." },
  { icon: Footprints, title: "Mobility & Gait", desc: "Self-report your balance and coordination. Subtle gait changes are among the earliest markers of neurological conditions." },
  { icon: MousePointerClick, title: "Reaction Time", desc: "A precision reflex test measuring your average response latency across three timed rounds." },
  { icon: Brain, title: "Memory Recall", desc: "Short-term sequence memory evaluation. Tests your ability to recall alphanumeric patterns of increasing complexity." },
  { icon: Dna, title: "Genetic Risk Factors", desc: "Family history questionnaire covering ALS, Parkinson's, Alzheimer's, MS, and known genetic markers." },
];

const platformFeatures = [
  { icon: TrendingUp, title: "Predictive Analytics", desc: "Track your scores over time and detect subtle trends before symptoms appear.", color: "teal" },
  { icon: Zap, title: "AI-Driven Recommendations", desc: "Personalized guidance based on your unique neurological profile and risk factors.", color: "pink" },
  { icon: FileText, title: "PDF & CSV Export", desc: "Download your complete report in any format — ready to bring to your next appointment.", color: "teal" },
  { icon: Share2, title: "Direct Physician Sharing", desc: "Share a secure report link or export directly to your healthcare provider.", color: "pink" },
  { icon: Shield, title: "Private & Secure", desc: "Your health data is encrypted at rest and in transit. Never sold or shared with third parties.", color: "teal" },
  { icon: Activity, title: "Early Detection Focus", desc: "Designed for individuals with genetic risk, giving you proactive insight into neurological health.", color: "pink" },
];

function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            Five Evaluations
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Comprehensive Assessment Modules
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Each module is designed around published neurological research to provide meaningful, actionable data.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {assessmentModules.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-teal/20 transition-all group">
              <div className="w-12 h-12 bg-teal/10 text-teal flex items-center justify-center rounded-xl mb-5 group-hover:bg-teal group-hover:text-white transition-all">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2">{title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
          <div className="bg-gradient-to-br from-teal to-teal/70 rounded-2xl p-6 text-white flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-white/20 flex items-center justify-center rounded-xl mb-5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Complete All Five</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                Finishing all modules unlocks your full AI-generated report with an overall risk score, domain breakdown, and recommendations.
              </p>
            </div>
            <Link href="/sign-up" className="mt-6 bg-white text-teal px-6 py-3 rounded-full font-semibold text-sm text-center hover:bg-white/90 transition-all">
              Start Now →
            </Link>
          </div>
        </div>

        {/* Platform features */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">Platform Features</h2>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">Everything you need to take control of your neurological health journey.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platformFeatures.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl mb-4 ${color === "teal" ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-gradient-to-br from-teal/5 via-white to-pink/5 rounded-3xl p-10 md:p-14 border border-teal/10 shadow-sm text-center">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            About NeuroVerse
          </div>
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-6">
            Born from a Passion for{" "}
            <span className="text-pink">Neurological Care</span>
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
            NeuroVerse was built for individuals who carry the weight of family history — who wonder if there's a way to be proactive
            rather than reactive about brain health. We combine published neurological research with modern AI to give you meaningful
            insight before symptoms appear.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {[
              { label: "ALS Biomarker Research", desc: "Based on published literature in early ALS detection" },
              { label: "Innovation & STEM", desc: "Grounded in neuroscience and machine learning" },
              { label: "Physician Integration", desc: "Designed to complement, not replace, medical care" },
            ].map(({ label, desc }) => (
              <div key={label} className="bg-white rounded-2xl p-6 border border-teal/10 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-teal mb-3 mx-auto" />
                <h4 className="font-semibold text-gray-900 mb-1">{label}</h4>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DisclaimerSection() {
  return (
    <section className="py-12 bg-slate-50 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-6">
        <div className="flex items-start gap-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mt-0.5">
            <div className="w-2 h-2 rounded-full bg-orange-400" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 mb-1">Important Medical Disclaimer</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              NeuroVerse is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment.
              Always seek the guidance of a qualified healthcare provider with any questions you may have regarding your health or a medical condition.
              Results from this platform should not be used to self-diagnose or replace clinical evaluation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-24 bg-gradient-to-br from-teal to-teal/80 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink/20 rounded-full blur-3xl" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6">
          Before It's Too Late
        </h2>
        <p className="text-white/80 text-lg mb-10 leading-relaxed">
          Early awareness is your most powerful tool. Start tracking your neurological health today
          and give yourself the information to act before symptoms appear.
        </p>
        <Link href="/sign-up" className="inline-flex items-center gap-2 bg-white text-teal px-10 py-4 rounded-full font-bold text-base hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl hover:scale-105">
          Begin Your Assessment <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <NavBar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <AboutSection />
        <DisclaimerSection />
        <CTASection />
      </main>
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={`${basePath}/logo.svg`} alt="" className="w-7 h-7 opacity-70" />
            <span className="font-semibold text-white">NeuroVerse</span>
          </div>
          <p className="text-sm">© {new Date().getFullYear()} NeuroVerse. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/sign-in" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/sign-up" className="hover:text-white transition-colors">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
