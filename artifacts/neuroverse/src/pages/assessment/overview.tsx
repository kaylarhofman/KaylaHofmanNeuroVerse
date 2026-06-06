import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessment, getGetAssessmentQueryKey, useCompleteAssessment, getGetAssessmentReportQueryKey, getListAssessmentsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link, useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, ArrowRight, Mic, Footprints, MousePointerClick, Brain, Dna, AlertCircle, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const TEAL = "#4DB8AF";
const PINK = "#E8A0B4";

export default function AssessmentOverview() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: assessment, isLoading } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  const completeAssessment = useCompleteAssessment();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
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

  const steps = [
    { id: "voice",    title: "Voice & Speech",  desc: "Read a short passage aloud to assess vocal clarity.",       icon: Mic },
    { id: "mobility", title: "Mobility & Gait",  desc: "Self-report your balance and movement coordination.",        icon: Footprints },
    { id: "reaction", title: "Reaction Time",    desc: "A quick visual reflex test — 3 rounds.",                    icon: MousePointerClick },
    { id: "memory",   title: "Memory Recall",    desc: "Test your short-term sequence memory — 3 rounds.",          icon: Brain },
    { id: "genetic",  title: "Genetic Factors",  desc: "Update your family history and neurological risk markers.", icon: Dna },
  ];

  const completedSteps = assessment.stepsCompleted || [];
  const doneCount = completedSteps.length;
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
            Assessment Modules
          </h1>
          <p className="text-muted-foreground mt-1">
            {doneCount < 5
              ? `Complete all 5 modules to unlock your report. (${doneCount} / 5 done)`
              : "All modules complete — generate your report below."}
          </p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{doneCount} / 5</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(doneCount / 5) * 100}%`,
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

            return (
              <Card
                key={step.id}
                className="overflow-hidden border transition-all"
                style={isCompleted ? { borderColor: `${TEAL}44` } : {}}
              >
                {isCompleted && (
                  <div className="h-0.5" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
                )}
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* Step number / check */}
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold"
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
              <h3 className="text-2xl font-bold font-playfair">All 5 Modules Complete!</h3>
              <p className="text-white/80 max-w-sm mx-auto mt-2 text-sm">
                Your results are saved. Generate your full neurological health report now.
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
              <span className="font-semibold text-foreground">{5 - doneCount} module{5 - doneCount !== 1 ? "s" : ""} remaining</span> — complete all to unlock your personalised report.
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
