import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessment, getGetAssessmentQueryKey, useCompleteAssessment, useSetChildAge, getGetAssessmentReportQueryKey, getListAssessmentsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link, useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, ArrowRight, Mic, Footprints, MousePointerClick, Brain, Dna, AlertCircle, Sparkles, BookOpen, Target } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEdition } from "@/contexts/edition";
import { useState } from "react";

const TEAL = "#4DB8AF";
const PINK = "#E8A0B4";

const ADULT_STEPS = [
  { id: "voice",    title: "Voice & Speech",  desc: "Read a short passage aloud to assess vocal clarity.",       icon: Mic },
  { id: "mobility", title: "Mobility & Gait",  desc: "Self-report your balance and movement coordination.",        icon: Footprints },
  { id: "reaction", title: "Reaction Time",    desc: "A quick visual reflex test — 3 rounds.",                    icon: MousePointerClick },
  { id: "memory",   title: "Memory Recall",    desc: "Test your short-term sequence memory — 3 rounds.",          icon: Brain },
  { id: "genetic",  title: "Genetic Factors",  desc: "Update your family history and neurological risk markers.", icon: Dna },
];

const PEDIATRIC_STEPS = [
  // ── Child completes ──────────────────────────────────────────────────────
  { id: "voice",    title: "Story Voice Challenge", desc: "Child reads a story aloud — AI scores speech clarity and language rhythm.",                          icon: Mic,              completedBy: "child" },
  { id: "reaction", title: "Bubble Pop Reaction",   desc: "Child pops colorful bubbles to measure cognitive processing speed against age-matched benchmarks.",  icon: Target,           completedBy: "child" },
  { id: "memory",   title: "Memory Quest Game",     desc: "Child taps back a sequence of emoji symbols — tests short-term memory and pattern recall.",          icon: Brain,            completedBy: "child" },
  // ── Guardian / adult completes ───────────────────────────────────────────
  { id: "mobility", title: "Movement Adventure",    desc: "Guardian rates the child's balance, coordination, and fine motor skills.",                           icon: Footprints,       completedBy: "guardian" },
  { id: "genetic",  title: "Parent Health History", desc: "Guardian completes family neurological history and the child's medical background.",                  icon: Dna,              completedBy: "guardian" },
  { id: "teacher",  title: "Teacher & Parent Input",desc: "Behavioral ratings and open-ended observations from guardians and teachers.",                        icon: BookOpen,         completedBy: "guardian" },
];

export default function AssessmentOverview() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";

  const [ageInput, setAgeInput] = useState("");
  const [ageError, setAgeError] = useState("");

  const steps = isPediatric ? PEDIATRIC_STEPS : ADULT_STEPS;
  const totalSteps = steps.length;

  const { data: assessment, isLoading } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  const completeAssessment = useCompleteAssessment();

  const setChildAgeMutation = useSetChildAge({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
      },
    },
  });

  const handleAgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = parseInt(ageInput, 10);
    if (!Number.isInteger(age) || age < 3 || age > 17) {
      setAgeError("Please enter a valid age between 3 and 17.");
      return;
    }
    setAgeError("");
    setChildAgeMutation.mutate({ id: assessmentId, data: { childAge: age } });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="space-y-4">
            {Array.from({ length: totalSteps }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!assessment) return null;

  if (assessment.status === "completed") {
    setLocation(`/assessment/${assessmentId}/report`);
    return null;
  }

  const completedSteps = assessment.stepsCompleted || [];
  const doneCount = steps.filter(s => completedSteps.includes(s.id)).length;
  const allCompleted = steps.every(s => completedSteps.includes(s.id));

  const handleComplete = () => {
    completeAssessment.mutate({ id: assessmentId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAssessmentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAssessmentReportQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}/report`);
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Age capture — pediatric only, shown until childAge is set */}
        {isPediatric && !assessment.childAge && (
          <div
            className="rounded-2xl p-6 border-2"
            style={{ borderColor: `${TEAL}55`, background: `linear-gradient(135deg, ${TEAL}0d, ${PINK}0d)` }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
                style={{ background: `linear-gradient(135deg, ${TEAL}33, ${PINK}33)` }}>
                🎂
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="font-semibold text-base font-playfair">How old is the child?</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    The child's age is used to calibrate scoring against age-appropriate developmental norms. All 5 modules will be graded for their specific stage.
                  </p>
                </div>
                <form onSubmit={handleAgeSubmit} className="flex items-end gap-3">
                  <div className="space-y-1.5 max-w-[120px]">
                    <Label htmlFor="child-age" className="text-sm">Age (3–17)</Label>
                    <Input
                      id="child-age"
                      type="number"
                      min={3}
                      max={17}
                      placeholder="e.g. 8"
                      value={ageInput}
                      onChange={e => { setAgeInput(e.target.value); setAgeError(""); }}
                      className="text-center text-base font-semibold"
                    />
                  </div>
                  <Button type="submit" disabled={setChildAgeMutation.isPending || !ageInput} className="gap-2">
                    {setChildAgeMutation.isPending ? "Saving…" : "Set Age →"}
                  </Button>
                </form>
                {ageError && <p className="text-sm text-destructive">{ageError}</p>}
                {setChildAgeMutation.isError && <p className="text-sm text-destructive">Failed to save — please try again.</p>}
              </div>
            </div>
          </div>
        )}

        {isPediatric && assessment.childAge && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl border" style={{ borderColor: `${TEAL}44`, background: `${TEAL}0a` }}>
            <span className="text-2xl">🎂</span>
            <div>
              <p className="text-sm font-medium">
                Scoring calibrated for age <strong>{assessment.childAge}</strong>
                {" — "}
                <span className="text-muted-foreground">
                  {assessment.childAge <= 5 ? "Early Childhood (3–5 yrs)" :
                   assessment.childAge <= 11 ? "School Age (6–11 yrs)" : "Adolescent (12–17 yrs)"}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">All module scores are graded against age-matched developmental norms.</p>
            </div>
            <button
              className="ml-auto text-xs text-muted-foreground underline"
              onClick={() => queryClient.setQueryData(getGetAssessmentQueryKey(assessmentId), (old: typeof assessment) => old ? { ...old, childAge: null } : old)}
            >
              Change
            </button>
          </div>
        )}

        {/* Header */}
        <div>
          <h1
            className="text-4xl font-bold font-playfair"
            style={{
              background: `linear-gradient(to right, ${TEAL}, ${PINK})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {isPediatric ? "Child Assessment Modules" : "Assessment Modules"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {doneCount < totalSteps
              ? `Complete all ${totalSteps} modules to unlock your report. (${doneCount} / ${totalSteps} done)`
              : "All modules complete — generate your report below."}
          </p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{doneCount} / {totalSteps}</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(doneCount / totalSteps) * 100}%`,
                background: `linear-gradient(to right, ${TEAL}, ${PINK})`,
              }}
            />
          </div>
        </div>

        {/* Step cards */}
        <div className="space-y-3">
          {steps.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id);
            const Icon = step.icon;
            const completedBy = "completedBy" in step ? step.completedBy as string : undefined;
            const prevCompletedBy = idx > 0 && "completedBy" in steps[idx - 1] ? (steps[idx - 1] as typeof step & { completedBy: string }).completedBy : undefined;
            const showSectionHeader = isPediatric && completedBy && completedBy !== prevCompletedBy;

            return (
              <div key={step.id}>
                {showSectionHeader && (
                  <div className="flex items-center gap-3 pt-2 pb-1">
                    <div className="h-px flex-1" style={{ background: `linear-gradient(to right, ${completedBy === "child" ? TEAL : PINK}, transparent)` }} />
                    <span
                      className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
                      style={completedBy === "child"
                        ? { background: `${TEAL}18`, color: TEAL }
                        : { background: `${PINK}22`, color: "#c07090" }}
                    >
                      {completedBy === "child" ? "🧒 Completed by the child" : "👨‍👩‍👧 Completed by a guardian"}
                    </span>
                    <div className="h-px flex-1" style={{ background: `linear-gradient(to left, ${completedBy === "child" ? TEAL : PINK}, transparent)` }} />
                  </div>
                )}

                <Card
                  className="overflow-hidden border transition-all"
                  style={isCompleted ? { borderColor: `${TEAL}44` } : {}}
                >
                  {isCompleted && (
                    <div className="h-0.5" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
                  )}
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: isCompleted
                            ? `linear-gradient(135deg, ${TEAL}, ${PINK})`
                            : "hsl(var(--muted))",
                          color: isCompleted ? "white" : "hsl(var(--muted-foreground))",
                        }}
                      >
                        {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                      </div>

                      <div>
                        <h3 className="font-semibold text-base flex items-center gap-2 font-playfair">
                          {step.title}
                          {isCompleted && (
                            <span
                              className="text-xs font-sans font-normal px-2 py-0.5 rounded-full text-white"
                              style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }}
                            >
                              Saved ✓
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-0.5">{step.desc}</p>
                      </div>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      variant={isCompleted ? "outline" : "default"}
                      className="shrink-0"
                      style={!isCompleted ? { background: `linear-gradient(135deg, ${TEAL}, ${TEAL}cc)` } : {}}
                    >
                      <Link href={`/assessment/${assessmentId}/${step.id}`}>
                        {isCompleted ? "Review" : "Start"}
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Generate report CTA */}
        {allCompleted ? (
          <div
            className="rounded-3xl p-8 text-center space-y-5 text-white shadow-xl"
            style={{ background: `linear-gradient(135deg, ${TEAL} 0%, ${PINK} 100%)` }}
          >
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-8 h-8" />
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold font-playfair">All {totalSteps} Modules Complete!</h3>
              <p className="text-white/80 max-w-sm mx-auto mt-2 text-sm">
                {isPediatric
                  ? "Results saved. Generate your child's age-matched neurological report now."
                  : "Your results are saved. Generate your full neurological health report now."}
              </p>
            </div>
            <Button
              size="lg"
              onClick={handleComplete}
              disabled={completeAssessment.isPending}
              className="bg-white hover:bg-white/90 font-bold px-10 text-base"
              style={{ color: TEAL }}
            >
              {completeAssessment.isPending ? "Generating..." : "Generate My Report"}
            </Button>
            {completeAssessment.isError && (
              <div className="flex items-center justify-center gap-2 text-sm bg-white/10 border border-white/20 rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Failed to generate report. Please try again.
              </div>
            )}
          </div>
        ) : (
          <div
            className="rounded-2xl p-6 text-center"
            style={{ background: `linear-gradient(135deg, ${TEAL}0a, ${PINK}0a)`, border: `1px dashed ${TEAL}55` }}
          >
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {totalSteps - doneCount} module{totalSteps - doneCount !== 1 ? "s" : ""} remaining
              </span>{" "}
              — complete all to unlock your personalised report.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
