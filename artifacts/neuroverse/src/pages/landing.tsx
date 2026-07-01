import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useUser, useAuth } from "@clerk/react";
import { useCreateAssessment } from "@workspace/api-client-react";
import {
  Brain, Mic, Footprints, MousePointerClick, Dna,
  FileText, Share2, TrendingUp, Shield, Zap, Menu, X,
  Play, ChevronRight, CheckCircle2, Activity, UserPlus, LayoutDashboard,
  BarChart3, Calendar, BookOpen, Sparkles
} from "lucide-react";
import {
  PediatricHeroSection,
  PediatricAgeGroupsSection,
  PediatricHowItWorksSection,
  PediatricAssessmentsSection,
  PediatricConditionsSection,
  PediatricCTASection,
} from "./landing-pediatric";

type Edition = "adults" | "pediatrics";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function NavBar({ edition, setEdition }: { edition: Edition; setEdition: (e: Edition) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isSignedIn } = useUser();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-teal/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-shrink-0">
          <img src={`${basePath}/logo-main.png`} alt="NeuroVerse Logo" className="h-10 w-10 object-contain" />
          <div>
            <span className="font-bold text-lg">
              <span className="text-teal">neuro</span><span className="text-pink">verse</span>
            </span>
            <div className="text-[9px] tracking-widest text-teal uppercase font-medium -mt-0.5">
              {edition === "pediatrics" ? "Junior · Ages 6–17" : "Cognitive Health Assessment"}
            </div>
          </div>
        </div>

        {/* Edition switcher */}
        <div className="hidden md:flex items-center bg-gray-100 rounded-full p-1 text-sm font-semibold">
          <button
            onClick={() => setEdition("adults")}
            className={`px-4 py-1.5 rounded-full transition-all ${
              edition === "adults"
                ? "bg-teal text-white shadow-sm"
                : "text-gray-500 hover:text-teal"
            }`}
          >
            Adults
          </button>
          <button
            onClick={() => setEdition("pediatrics")}
            className={`px-4 py-1.5 rounded-full transition-all ${
              edition === "pediatrics"
                ? "bg-pink text-white shadow-sm"
                : "text-gray-500 hover:text-pink"
            }`}
          >
            Pediatrics
          </button>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <a href="#about" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">About</a>
          <a href="#how-it-works" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">How It Works</a>
          <a href="#assessments" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">Assessments</a>
          <a href="#vision" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">Vision</a>
          <a href="#our-story" className="text-sm text-gray-600 hover:text-teal transition-colors font-medium">Our Story</a>
          {isSignedIn ? (
            <Link href="/dashboard" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-teal/90 transition-all shadow-sm">
              Go to Dashboard
            </Link>
          ) : (
            <Link href="/sign-up" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-teal/90 transition-all shadow-sm">
              {edition === "pediatrics" ? "Child Assessment" : "Begin Assessment"}
            </Link>
          )}
        </nav>

        <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(o => !o)}>
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-teal/10 px-6 py-4 flex flex-col gap-4">
          {/* Mobile edition switcher */}
          <div className="flex items-center bg-gray-100 rounded-full p-1 text-sm font-semibold w-fit">
            <button
              onClick={() => { setEdition("adults"); setMenuOpen(false); }}
              className={`px-4 py-1.5 rounded-full transition-all ${edition === "adults" ? "bg-teal text-white" : "text-gray-500"}`}
            >Adults</button>
            <button
              onClick={() => { setEdition("pediatrics"); setMenuOpen(false); }}
              className={`px-4 py-1.5 rounded-full transition-all ${edition === "pediatrics" ? "bg-pink text-white" : "text-gray-500"}`}
            >Pediatrics</button>
          </div>
          <a href="#about" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#how-it-works" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="#assessments" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>Assessments</a>
          <a href="#vision" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>Vision</a>
          <a href="#our-story" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>Our Story</a>
          {isSignedIn ? (
            <Link href="/dashboard" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold w-fit" onClick={() => setMenuOpen(false)}>
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="text-sm text-gray-600 hover:text-teal font-medium" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link href="/sign-up" className="bg-teal text-white px-5 py-2 rounded-full text-sm font-semibold w-fit" onClick={() => setMenuOpen(false)}>
                {edition === "pediatrics" ? "Child Assessment" : "Begin Assessment"}
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

function HeroSection({ onBegin }: { onBegin?: () => void }) {
  return (
    <section id="about" className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-white via-teal/5 to-pink/10 pt-20">
      <div className="absolute top-20 right-10 w-72 h-72 bg-teal/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-pink/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-center relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Activity className="w-3.5 h-3.5" />
            Early Neurological Detection
          </div>
          <h1 className="font-playfair text-5xl md:text-6xl font-bold leading-tight text-gray-900 mb-6">
            Understand Your{" "}
            <span className="text-teal">Brain</span>{" "}Before It's{" "}
            <span className="text-pink">Too Late</span>
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed mb-8">
            NeuroVerse is a cognitive health assessment platform for individuals genetically at risk for neurological disorders — helping predict symptom onset and support personalized physician care.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={onBegin} className="flex items-center justify-center gap-2 bg-teal text-white px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/90 transition-all shadow-lg hover:shadow-xl">
              Begin Your Assessment <ChevronRight className="w-4 h-4" />
            </button>
            <a href="#how-it-works" className="flex items-center justify-center gap-2 border-2 border-teal/30 text-teal px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/5 transition-all">
              Learn More
            </a>
          </div>

          <div className="flex gap-8 mt-12">
            <div>
              <div className="text-3xl font-bold text-teal">1 in 5</div>
              <div className="text-sm text-gray-500 mt-1">Adults face neurological disorder</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-pink">5</div>
              <div className="text-sm text-gray-500 mt-1">Interactive evaluations</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-teal">AI</div>
              <div className="text-sm text-gray-500 mt-1">Powered analysis</div>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-4 bg-gradient-to-br from-teal/20 to-pink/20 rounded-3xl blur-2xl" />
            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-teal/10">
              <div className="relative bg-gradient-to-br from-teal/80 to-pink/60 aspect-video flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 225">
                  {([
                    [80,60],[200,45],[320,60],[60,112],[140,100],[200,112],[260,100],[340,112],[80,165],[200,178],[320,165]
                  ] as [number,number][]).map(([cx,cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="5" fill="white" />
                  ))}
                  {([
                    [80,60,200,45],[200,45,320,60],[80,60,60,112],[80,60,140,100],[200,45,200,112],
                    [200,45,260,100],[320,60,340,112],[320,60,260,100],[60,112,80,165],[140,100,80,165],
                    [200,112,200,178],[260,100,320,165],[340,112,320,165],[140,100,200,112],[260,100,200,112]
                  ] as [number,number,number,number][]).map(([x1,y1,x2,y2], i) => (
                    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="1" />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <img src={`${basePath}/logo-main.png`} className="w-24 h-24 object-contain mb-3 opacity-90" alt="" />
                  <p className="text-white/80 text-sm font-medium tracking-wide">Introduction Video</p>
                </div>
                <Link href="/sign-up" className="relative z-10 w-16 h-16 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110 group">
                  <Play className="w-6 h-6 text-teal ml-1 group-hover:scale-110 transition-transform" />
                </Link>
              </div>
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-1">About NeuroVerse</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  Learn how NeuroVerse uses validated cognitive, motor, and genetic assessments to detect early neurological biomarkers.
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <span className="text-xs text-teal font-medium bg-teal/10 px-3 py-1 rounded-full">5 min watch</span>
                  <span className="text-xs text-gray-400">Created by Kayla Hofman</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full fill-white">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
        </svg>
      </div>
    </section>
  );
}

const steps = [
  {
    num: "01", color: "teal" as const, icon: UserPlus,
    title: "Create Your Account",
    desc: "Sign up and build your profile, including any known genetic or family risk factors for neurological disorders.",
  },
  {
    num: "02", color: "pink" as const, icon: LayoutDashboard,
    title: "View Your Dashboard",
    desc: "Access your personalized dashboard showing all past and current assessments, progress, and health trends over time.",
  },
  {
    num: "03", color: "teal" as const, icon: Brain,
    title: "Complete 5 Evaluations",
    desc: "Work through five interactive neurological assessments at your own pace — analyzed in real-time by our AI engine.",
  },
  {
    num: "04", color: "pink" as const, icon: Share2,
    title: "Export & Share Results",
    desc: "Receive a detailed neurological health report. Export securely as PDF or CSV and share directly with your physician.",
  },
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-br from-teal/5 to-pink/5">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            How It Works
          </div>
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">
            Your Path to{" "}
            <span className="text-teal">Neurological Insight</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            NeuroVerse guides you through a simple, structured process — from signup to physician-ready reports.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 relative">
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-teal via-pink to-teal z-0" />
          {steps.map(({ num, title, desc, icon: Icon, color }, i) => {
            const isTeal = color === "teal";
            return (
              <div key={num} className="relative z-10 flex flex-col items-center text-center">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-lg ${isTeal ? "bg-teal" : "bg-pink"}`}>
                  <Icon className="text-white" size={32} />
                </div>
                <span className={`text-xs font-bold tracking-widest mb-2 ${isTeal ? "text-teal" : "text-pink"}`}>{num}</span>
                <h3 className="font-bold text-gray-900 mb-2 text-base">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const assessmentModules = [
  {
    icon: Mic, tag: "Test 1", color: "teal" as const,
    title: "Voice & Speech Analysis",
    desc: "Read a short passage aloud while our AI analyzes vocal clarity, tone, and cadence for early markers of neurological change. Review and re-record as needed.",
  },
  {
    icon: Footprints, tag: "Test 2", color: "pink" as const,
    title: "Mobility & Gait Assessment",
    desc: "Provide movement data to evaluate your ability to move comfortably. AI analysis identifies subtle patterns that may indicate early motor changes.",
  },
  {
    icon: MousePointerClick, tag: "Test 3", color: "teal" as const,
    title: "Reaction Time Testing",
    desc: "Participate in three reaction time challenges that measure cognitive processing speed and neural response — key indicators of neurological health.",
  },
  {
    icon: Brain, tag: "Test 4", color: "pink" as const,
    title: "Memory Recall Exam",
    desc: "A structured memory evaluation that tests short-term recall and cognitive retention, providing insight into potential early-stage cognitive decline.",
  },
  {
    icon: Dna, tag: "Test 5", color: "teal" as const,
    title: "Genetic Risk Factors",
    desc: "Report known genetic predispositions and family history of neurological disorders to contextualize your results within a personalized risk profile.",
  },
];

const platformFeatures = [
  { icon: FileText,   color: "teal" as const, title: "Comprehensive Report",     desc: "A detailed summary of your overall neurological health and risk level, combining all five assessment results." },
  { icon: Zap,        color: "pink" as const, title: "Actionable Insights",      desc: "Personalized guidance based on your unique neurological profile and risk factors." },
  { icon: TrendingUp, color: "teal" as const, title: "Predictive Analytics",     desc: "Advanced models that anticipate potential neurological changes before symptoms emerge." },
  { icon: Share2,     color: "pink" as const, title: "Direct Physician Sharing", desc: "Share your report directly with your doctor — no clinic visit required for initial consultation." },
  { icon: Shield,     color: "teal" as const, title: "Secure & Private",         desc: "Your health data is handled with the highest standards of security and medical privacy." },
  { icon: Calendar,   color: "pink" as const, title: "Weekly Comparisons",       desc: "Track your scores week-over-week to identify trends and monitor your neurological health journey." },
  { icon: BarChart3,  color: "teal" as const, title: "Early Neurological Detection", desc: "Designed for individuals with genetic risk, giving you proactive insight before symptoms appear." },
];

function FeaturesSection() {
  return (
    <section id="assessments" className="py-24 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            Five Evaluations
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Comprehensive Assessment Modules
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Each test is designed to capture a different dimension of neurological health — together forming a comprehensive picture of your cognitive wellbeing.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {assessmentModules.map(({ icon: Icon, title, desc, color, tag }) => {
            const isTeal = color === "teal";
            return (
              <div key={title} className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all group ${
                isTeal ? "border-teal/15 hover:border-teal/30" : "border-pink/15 hover:border-pink/30"
              }`}>
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${
                    isTeal
                      ? "bg-teal/10 group-hover:bg-teal/20 text-teal"
                      : "bg-pink/10 group-hover:bg-pink/20 text-pink"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isTeal ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"
                  }`}>{tag}</span>
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            );
          })}
          <div className="bg-gradient-to-br from-teal to-teal/70 rounded-2xl p-6 text-white flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-white/20 flex items-center justify-center rounded-xl mb-5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Complete All Five</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                Complete all five assessments and receive your comprehensive neurological health report — shareable with your doctor.
              </p>
            </div>
            <Link href="/sign-up" className="mt-6 bg-white text-teal px-6 py-3 rounded-full font-semibold text-sm text-center hover:bg-white/90 transition-all">
              Start Now →
            </Link>
          </div>
        </div>

        <div id="vision" className="text-center mb-12">
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">Platform Features</h2>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">
            NeuroVerse doesn't just give you data — it gives you a clear picture of your neurological health and tools to act on it.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platformFeatures.slice(0, 6).map(({ icon: Icon, title, desc, color }) => {
            const isTeal = color === "teal";
            return (
              <div key={title} className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all ${
                isTeal ? "border-teal/10" : "border-pink/10"
              }`}>
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl mb-4 ${
                  isTeal ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className={`font-semibold mb-2 ${isTeal ? "text-teal" : "text-pink"}`}>{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="our-story" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left: visual card */}
          <div className="relative">
            <div className="bg-gradient-to-br from-teal/10 to-pink/10 rounded-3xl p-10 border border-teal/10">
              {/* Profile card */}
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-teal to-teal/70 rounded-2xl flex items-center justify-center">
                    <Brain className="text-white" size={26} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Kayla Hofman</h3>
                    <p className="text-teal text-sm font-medium">Founder &amp; Creator</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed italic">
                  "What if there was a more accessible way to detect neurological changes before they become severe?"
                </p>
              </div>
              {/* Two info cards */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-teal/10">
                  <BookOpen className="text-teal mb-2" size={20} />
                  <p className="text-xs font-semibold text-gray-800">ALS Biomarker Research</p>
                  <p className="text-xs text-gray-500 mt-1">Published literature review</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-pink/10">
                  <Sparkles className="text-pink mb-2" size={20} />
                  <p className="text-xs font-semibold text-gray-800">UCI BEAM Program</p>
                  <p className="text-xs text-gray-500 mt-1">Innovation &amp; STEM experience</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: text content */}
          <div>
            <div className="inline-flex items-center gap-2 bg-pink/10 text-pink px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              Our Story
            </div>
            <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-6">
              Born from a Passion for the{" "}
              <span className="text-teal">Human Brain</span>
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                When Kayla Hofman first began studying human anatomy, she was struck by a profound realization: our entire identity depends on the brain — yet it is remarkably vulnerable. Research shows that{" "}
                <strong className="text-gray-800">1 in 5 adults</strong>{" "}
                will experience a serious neurological disorder in their lifetime.
              </p>
              <p>
                After publishing a literature review on biomarkers for ALS, Kayla asked a critical question:{" "}
                <em>What if we could detect neurological changes before they become severe?</em>
              </p>
              <p>
                That question became NeuroVerse — a platform designed to empower individuals who may be genetically at risk, helping them and their physicians get ahead of potential neurological changes through accessible, evidence-based assessments.
              </p>
            </div>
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
          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center mt-0.5">
            <div className="w-2 h-2 rounded-full bg-orange-400" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 mb-2">Important Medical Disclaimer</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              NeuroVerse is designed for informational and screening purposes only. It does not provide medical diagnosis, treatment, or advice. Results should always be discussed with a qualified healthcare professional. If you are experiencing a medical emergency, please call emergency services immediately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTASection({ onBegin }: { onBegin?: () => void }) {
  return (
    <section className="py-24 bg-gradient-to-br from-teal to-teal/80 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink/20 rounded-full blur-3xl" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6">
          Before It's Too Late
        </h2>
        <p className="text-white/80 text-lg mb-10 leading-relaxed">
          Take your first step toward understanding your neurological health today.
        </p>
        <button onClick={onBegin} className="inline-flex items-center gap-2 bg-white text-teal px-10 py-4 rounded-full font-bold text-base hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl hover:scale-105">
          Begin Your Assessment <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const [edition, setEdition] = useState<Edition>("adults");
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const createAssessment = useCreateAssessment();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [edition]);

  const isPediatric = edition === "pediatrics";

  const handleBegin = () => {
    if (isSignedIn) {
      createAssessment.mutate(
        { data: { edition: isPediatric ? "pediatrics" : "adults" } },
        {
          onSuccess: (newAssessment) => {
            setLocation(`/assessment/${newAssessment.id}`);
          },
        }
      );
    } else {
      setLocation("/sign-up");
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <NavBar edition={edition} setEdition={setEdition} />
      <main className="flex-1">
        {isPediatric ? (
          <>
            <PediatricHeroSection onBegin={handleBegin} />
            <PediatricAgeGroupsSection />
            <PediatricHowItWorksSection />
            <PediatricAssessmentsSection />
            <PediatricConditionsSection />
            <DisclaimerSection />
            <PediatricCTASection onBegin={handleBegin} />
          </>
        ) : (
          <>
            <HeroSection onBegin={handleBegin} />
            <HowItWorksSection />
            <FeaturesSection />
            <AboutSection />
            <DisclaimerSection />
            <CTASection onBegin={handleBegin} />
          </>
        )}
      </main>
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-3">
              <img src={`${basePath}/logo-main.png`} alt="" className="w-8 h-8 object-contain opacity-80" />
              <span className="font-semibold text-white">
                <span className="text-teal">neuro</span><span className="text-pink">verse</span>
              </span>
            </div>
            <p>© 2026 NeuroVerse. Created by Kayla Hofman. All rights reserved.</p>
            <p className="text-xs text-gray-600">For informational purposes only. Not a substitute for medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
