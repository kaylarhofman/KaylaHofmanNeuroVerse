import { Link } from "wouter";
import {
  Brain, Mic, Footprints, MousePointerClick,
  FileText, Share2, TrendingUp, Shield, Zap, Menu,
  ChevronRight, CheckCircle2, Activity, UserPlus, LayoutDashboard,
  BarChart3, Calendar, Users, Sparkles, BookOpen, Heart,
  Gamepad2, Target, Star, FlaskConical,
} from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const ageGroups = [
  {
    range: "6–7",
    label: "Early Childhood",
    color: "teal" as const,
    desc: "Language milestones, basic motor coordination, and early memory development compared to age-matched norms.",
  },
  {
    range: "8–10",
    label: "Middle Childhood",
    color: "pink" as const,
    desc: "Reading fluency, sustained attention, working memory, and school-readiness cognitive benchmarks.",
  },
  {
    range: "11–13",
    label: "Pre-Adolescence",
    color: "teal" as const,
    desc: "Processing speed, complex problem solving, and emotional regulation compared to peer development curves.",
  },
  {
    range: "14–17",
    label: "Adolescence",
    color: "pink" as const,
    desc: "Executive function, abstract reasoning, and pre-adult cognitive benchmarks with transition-aware norms.",
  },
];

export function PediatricHeroSection({ onBegin }: { onBegin?: () => void }) {
  return (
    <section id="about" className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-white via-teal/5 to-pink/10 pt-20">
      <div className="absolute top-20 right-10 w-72 h-72 bg-teal/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-pink/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-center relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Activity className="w-3.5 h-3.5" />
            Ages 6–17 · Pediatric Neurological Monitoring
          </div>
          <h1 className="font-playfair text-5xl md:text-6xl font-bold leading-tight text-gray-900 mb-6">
            Track Your Child's{" "}
            <span className="text-teal">Brain Development</span>{" "}
            <span className="text-pink">Early.</span>
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed mb-8">
            NeuroVerse Junior uses age-matched norms to detect delays, plateaus, and regressions in neurological development — before they're missed. Built for children genetically at risk for pediatric neurological conditions.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={onBegin} className="flex items-center justify-center gap-2 bg-teal text-white px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/90 transition-all shadow-lg hover:shadow-xl">
              Begin Child Assessment <ChevronRight className="w-4 h-4" />
            </button>
            <a href="#how-it-works" className="flex items-center justify-center gap-2 border-2 border-teal/30 text-teal px-8 py-4 rounded-full font-semibold text-base hover:bg-teal/5 transition-all">
              Learn More
            </a>
          </div>

          <div className="flex gap-8 mt-12">
            <div>
              <div className="text-3xl font-bold text-teal">7</div>
              <div className="text-sm text-gray-500 mt-1">Pediatric conditions targeted</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-pink">4</div>
              <div className="text-sm text-gray-500 mt-1">Age-matched norm groups</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div>
              <div className="text-3xl font-bold text-teal">AI</div>
              <div className="text-sm text-gray-500 mt-1">Developmental analysis</div>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-4 bg-gradient-to-br from-teal/20 to-pink/20 rounded-3xl blur-2xl" />
            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-teal/10">
              <div className="bg-gradient-to-br from-teal/80 to-pink/60 p-6">
                <div className="text-white/90 text-xs font-semibold tracking-widest uppercase mb-4">Age-Matched Score Report</div>
                {ageGroups.map((g) => (
                  <div key={g.range} className="flex items-center gap-3 mb-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white min-w-[44px] text-center`}>
                      {g.range}
                    </span>
                    <div className="flex-1 bg-white/20 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full"
                        style={{ width: g.range === "6–7" ? "72%" : g.range === "8–10" ? "85%" : g.range === "11–13" ? "61%" : "90%" }}
                      />
                    </div>
                    <span className="text-white/80 text-xs font-medium">{g.label}</span>
                  </div>
                ))}
              </div>
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-1">Developmental Trajectory</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  Scores are benchmarked against age-matched peers, not adult norms — detecting delays, plateaus, and regressions specific to your child's developmental stage.
                </p>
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

export function PediatricAgeGroupsSection() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            Age-Matched Norms
          </div>
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">
            Scoring Built for <span className="text-teal">Every Stage</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            A child's score is compared against peers in the same age band — not adults. We detect deviations from <strong>expected developmental growth</strong>, not adult decline.
          </p>
        </div>
        <div className="grid md:grid-cols-4 gap-6">
          {ageGroups.map(({ range, label, color, desc }) => {
            const isTeal = color === "teal";
            return (
              <div key={range} className={`rounded-2xl p-6 border-2 text-center ${isTeal ? "border-teal/20 bg-teal/5" : "border-pink/20 bg-pink/5"}`}>
                <div className={`text-4xl font-bold mb-1 ${isTeal ? "text-teal" : "text-pink"}`}>{range}</div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">{label}</div>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-8 bg-gradient-to-r from-teal/5 to-pink/5 rounded-2xl p-6 border border-teal/10 flex flex-col md:flex-row gap-6 items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-teal/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-teal" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-1">We detect three types of concern</h4>
              <p className="text-gray-500 text-sm">Delayed development · Plateau in progress · Sudden regression</p>
            </div>
          </div>
          <div className="flex gap-6 text-center">
            {[["Delayed", "Development"], ["Progress", "Plateau"], ["Sudden", "Regression"]].map(([a, b]) => (
              <div key={a}>
                <div className="w-10 h-10 bg-pink/10 rounded-full flex items-center justify-center mx-auto mb-1">
                  <div className="w-3 h-3 rounded-full bg-pink" />
                </div>
                <div className="text-xs font-medium text-gray-700">{a}</div>
                <div className="text-xs text-gray-400">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const pediatricSteps = [
  {
    num: "01", color: "teal" as const, icon: UserPlus,
    title: "Guardian Creates Account",
    desc: "A parent or guardian signs up and creates a child profile, including age, medical history, and any known genetic risk factors.",
  },
  {
    num: "02", color: "pink" as const, icon: LayoutDashboard,
    title: "Select Age Group",
    desc: "Choose your child's age group (6–7, 8–10, 11–13, or 14–17) so scores are benchmarked against the right developmental norms.",
  },
  {
    num: "03", color: "teal" as const, icon: Gamepad2,
    title: "Complete Gamified Challenges",
    desc: "Children work through six fun, age-appropriate challenges — from bubble-pop reaction games to story-based voice prompts.",
  },
  {
    num: "04", color: "pink" as const, icon: Share2,
    title: "Review & Share the Report",
    desc: "Receive an age-matched developmental report. Share directly with your pediatrician or pediatric neurologist.",
  },
];

export function PediatricHowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-br from-teal/5 to-pink/5">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            How It Works
          </div>
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">
            A Path Built for <span className="text-teal">Young Minds</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Designed for guardians and children together — simple, guided, and always age-appropriate.
          </p>
        </div>
        <div className="grid md:grid-cols-4 gap-6 relative">
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-teal via-pink to-teal z-0" />
          {pediatricSteps.map(({ num, title, desc, icon: Icon, color }) => {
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

const pediatricAssessments = [
  {
    icon: Mic, tag: "Challenge 1", color: "teal" as const,
    title: "Story Voice Challenge",
    desc: "Children listen to a short age-appropriate story prompt and respond aloud. Our AI analyzes speech clarity, language structure, and vocal development markers.",
    badge: "🎙️ Story-based",
    detects: ["ASD", "Developmental Delay", "Cerebral Palsy"],
  },
  {
    icon: Footprints, tag: "Challenge 2", color: "pink" as const,
    title: "Movement Adventure",
    desc: "Fun movement challenges calibrated by age group evaluate balance, coordination, and fine motor control — key indicators of neuromotor development.",
    badge: "🏃 Gamified",
    detects: ["Cerebral Palsy", "DMD", "Developmental Delay"],
  },
  {
    icon: Target, tag: "Challenge 3", color: "teal" as const,
    title: "Bubble Pop Reaction",
    desc: "Pop colorful bubbles as fast as possible! This engaging game measures cognitive processing speed and neural response timing against age-matched benchmarks.",
    badge: "🫧 Game",
    detects: ["ADHD", "Concussion", "Epilepsy"],
  },
  {
    icon: Brain, tag: "Challenge 4", color: "pink" as const,
    title: "Memory Quest Game",
    desc: "Follow a sequence of colors, sounds, or symbols — then repeat it! An adventure-themed challenge that measures short-term memory and pattern recognition.",
    badge: "🧩 Adventure",
    detects: ["Concussion", "Epilepsy", "ADHD"],
  },
  {
    icon: Users, tag: "Challenge 5", color: "teal" as const,
    title: "Parent Health History",
    desc: "A guardian-completed questionnaire covering developmental milestones, medical history, family risk factors, and behavioral observations over time.",
    badge: "👪 Guardian",
    detects: ["All 7 conditions"],
  },
  {
    icon: BookOpen, tag: "Challenge 6", color: "pink" as const,
    title: "Teacher & Parent Input Module",
    desc: "Invite teachers and caregivers to contribute behavioral observations, attention patterns, and classroom performance data — adding crucial context to the assessment.",
    badge: "🏫 Collaborative",
    detects: ["ADHD", "ASD", "Developmental Delay"],
  },
];

export function PediatricAssessmentsSection() {
  return (
    <section id="assessments" className="py-24 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            Six Challenges
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Assessments Kids <span className="text-pink">Actually Enjoy</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Every challenge is gamified and age-calibrated — engaging for children while capturing the precise neurological data clinicians need.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {pediatricAssessments.map(({ icon: Icon, title, desc, color, tag, badge, detects }) => {
            const isTeal = color === "teal";
            return (
              <div key={title} className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all group flex flex-col ${
                isTeal ? "border-teal/15 hover:border-teal/30" : "border-pink/15 hover:border-pink/30"
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${
                    isTeal ? "bg-teal/10 group-hover:bg-teal/20 text-teal" : "bg-pink/10 group-hover:bg-pink/20 text-pink"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isTeal ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"
                  }`}>{tag}</span>
                </div>
                <span className="text-xs text-gray-400 mb-2 block">{badge}</span>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">{desc}</p>
                <div className="mt-auto pt-3 border-t border-gray-100">
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-1.5">Detects signals for</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detects.map(d => (
                      <span key={d} className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        isTeal ? "bg-teal/8 text-teal" : "bg-pink/8 text-pink"
                      }`}>{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Complete all card */}
          <div className="bg-gradient-to-br from-teal to-teal/70 rounded-2xl p-6 text-white flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-white/20 flex items-center justify-center rounded-xl mb-5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Complete All Six</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                Complete all six challenges to receive a full age-matched neurological development report, shareable with your child's physician.
              </p>
            </div>
            <Link href="/sign-up" className="mt-6 bg-white text-teal px-6 py-3 rounded-full font-semibold text-sm text-center hover:bg-white/90 transition-all">
              Start Now →
            </Link>
          </div>
        </div>

        {/* Platform features */}
        <div id="vision" className="text-center mb-12 mt-16">
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">Platform Features</h2>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">
            Purpose-built for pediatric care teams, guardians, and children — not adapted from adult tools.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: BarChart3, color: "teal" as const, title: "Age-Matched Norms", desc: "Every score benchmarked against age-specific developmental peers — detecting deviations from expected growth, not adult decline." },
            { icon: TrendingUp, color: "pink" as const, title: "Developmental Trajectory", desc: "Track growth patterns session over session. Automatically flags plateaus, delays, or sudden regressions for clinician review." },
            { icon: Users, color: "teal" as const, title: "Parent Symptom Dashboard", desc: "A dedicated guardian portal for logging behavioral changes, symptom tracking, and developmental milestone observations over time." },
            { icon: Star, color: "pink" as const, title: "Gamified for Engagement", desc: "Child-friendly interfaces, reward animations, and age-appropriate language keep children engaged through the full assessment." },
            { icon: FlaskConical, color: "teal" as const, title: "Clinically-Validated Conditions", desc: "Assessment protocols calibrated for 7 pediatric neurological conditions in alignment with published pediatric neurology clinical standards." },
            { icon: Shield, color: "pink" as const, title: "Secure & HIPAA-Aware", desc: "Your child's data is handled with the highest standards of pediatric health privacy and security." },
          ].map(({ icon: Icon, title, desc, color }) => {
            const isTeal = color === "teal";
            return (
              <div key={title} className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all ${isTeal ? "border-teal/10" : "border-pink/10"}`}>
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl mb-4 ${isTeal ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"}`}>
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

const conditions = [
  { name: "Concussion", desc: "Recovery monitoring and cognitive impact tracking after head injury.", icon: "🧠" },
  { name: "Epilepsy", desc: "Cognitive profile monitoring and attention/memory impact assessment.", icon: "⚡" },
  { name: "Cerebral Palsy", desc: "Motor and cognitive development tracking against age-matched milestones.", icon: "🤝" },
  { name: "Developmental Delay", desc: "Early milestone detection and longitudinal growth curve monitoring.", icon: "📈" },
  { name: "ADHD", desc: "Attention, processing speed, and impulse control profiling across sessions.", icon: "🎯" },
  { name: "Duchenne Muscular Dystrophy", desc: "Cognitive profile monitoring and communication skill tracking.", icon: "💪" },
  { name: "Autism Spectrum Disorder", desc: "Developmental monitoring and communication tracking — not diagnosis.", icon: "🌐" },
];

export function PediatricConditionsSection() {
  return (
    <section id="our-story" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-pink/10 text-pink px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            7 Conditions
          </div>
          <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-4">
            Built for <span className="text-teal">7 Pediatric Conditions</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Our assessments are calibrated for the conditions most impacting children's neurological development, in alignment with pediatric neurological care protocols.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {conditions.map(({ name, desc, icon }, i) => (
            <div key={name} className={`rounded-2xl p-6 border flex items-start gap-4 hover:shadow-md transition-all ${
              i % 2 === 0 ? "border-teal/15 bg-teal/3 hover:border-teal/30" : "border-pink/15 bg-pink/3 hover:border-pink/30"
            }`}>
              <div className="text-3xl flex-shrink-0">{icon}</div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{name}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Founder story — shared context */}
        <div className="grid md:grid-cols-2 gap-16 items-center pt-8 border-t border-gray-100">
          <div className="relative">
            <div className="bg-gradient-to-br from-teal/10 to-pink/10 rounded-3xl p-10 border border-teal/10">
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
                  "What if we could catch neurological differences in children early enough to actually change outcomes?"
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-teal/10">
                  <Heart className="text-teal mb-2" size={20} />
                  <p className="text-xs font-semibold text-gray-800">Pediatric Care Focus</p>
                  <p className="text-xs text-gray-500 mt-1">Clinical care alignment</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-pink/10">
                  <Sparkles className="text-pink mb-2" size={20} />
                  <p className="text-xs font-semibold text-gray-800">UCI BEAM Program</p>
                  <p className="text-xs text-gray-500 mt-1">Innovation &amp; STEM experience</p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 bg-pink/10 text-pink px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              Our Story
            </div>
            <h2 className="font-playfair text-4xl font-bold text-gray-900 mb-6">
              Born from a Passion for the{" "}
              <span className="text-teal">Developing Brain</span>
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                While studying neurology and publishing research on biomarkers, Kayla Hofman became aware of a critical gap: the tools built for adult neurological monitoring were being stretched to serve children — with poor fit.
              </p>
              <p>
                NeuroVerse Junior was designed from the ground up for pediatric neurological monitoring — comparing children to age-matched peers, not adult norms, and flagging developmental patterns that matter for kids.
              </p>
              <p>
                With a focus on clinically-validated pediatric conditions and a commitment to making assessment engaging for children, NeuroVerse Junior aims to give clinicians, guardians, and educators a shared window into each child's neurological journey.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PediatricCTASection({ onBegin }: { onBegin?: () => void }) {
  return (
    <section className="py-24 bg-gradient-to-br from-teal to-teal/80 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink/20 rounded-full blur-3xl" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6">
          Early Detection Changes Everything
        </h2>
        <p className="text-white/80 text-lg mb-10 leading-relaxed">
          Give your child the advantage of early neurological monitoring — before delays become deficits.
        </p>
        <button onClick={onBegin} className="inline-flex items-center gap-2 bg-white text-teal px-10 py-4 rounded-full font-bold text-base hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl hover:scale-105">
          Begin Child Assessment <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
