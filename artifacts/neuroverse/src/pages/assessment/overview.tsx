import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessment, getGetAssessmentQueryKey, useCompleteAssessment, getGetAssessmentReportQueryKey, getListAssessmentsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link, useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Circle, ArrowRight, Mic, Footprints, MousePointerClick, Brain, Dna, AlertCircle, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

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
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!assessment) return null;

  if (assessment.status === 'completed') {
    setLocation(`/assessment/${assessmentId}/report`);
    return null;
  }

  const steps = [
    { id: 'voice', title: 'Voice & Speech', desc: 'Read a short passage aloud to assess vocal clarity.', icon: Mic, path: `/assessment/${assessmentId}/voice` },
    { id: 'mobility', title: 'Mobility & Gait', desc: 'Self-report your balance and movement coordination.', icon: Footprints, path: `/assessment/${assessmentId}/mobility` },
    { id: 'reaction', title: 'Reaction Time', desc: 'A quick visual reflex test.', icon: MousePointerClick, path: `/assessment/${assessmentId}/reaction` },
    { id: 'memory', title: 'Memory Recall', desc: 'Test your short-term sequence memory.', icon: Brain, path: `/assessment/${assessmentId}/memory` },
    { id: 'genetic', title: 'Genetic Factors', desc: 'Update your family history and risk markers.', icon: Dna, path: `/assessment/${assessmentId}/genetic` }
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assessment Overview</h1>
          <p className="text-muted-foreground mt-1">
            {doneCount < 5
              ? `Complete all 5 modules to receive your report. (${doneCount}/5 done)`
              : "All modules complete — generate your report below."}
          </p>
        </div>

        <div className="space-y-4">
          {steps.map((step) => {
            const isCompleted = completedSteps.includes(step.id);
            const Icon = step.icon;

            return (
              <Card key={step.id} className={`transition-colors ${isCompleted ? 'bg-muted/30 border-primary/20' : ''}`}>
                <CardContent className="p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${isCompleted ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        {step.title}
                        {isCompleted && <span className="text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full">Saved ✓</span>}
                      </h3>
                      <p className="text-sm text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>

                  <Button asChild variant={isCompleted ? "outline" : "default"} size="sm">
                    <Link href={step.path}>
                      {isCompleted ? 'Review' : 'Start'} <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {allCompleted ? (
          <div className="bg-primary text-primary-foreground rounded-2xl p-8 text-center space-y-4 shadow-lg">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            </div>
            <h3 className="text-2xl font-bold">All 5 Modules Complete!</h3>
            <p className="text-primary-foreground/80 max-w-sm mx-auto">
              Your results are saved. Click below to generate your full neurological health report.
            </p>
            <Button
              size="lg"
              onClick={handleComplete}
              disabled={completeAssessment.isPending}
              className="bg-white text-primary hover:bg-white/90 font-bold px-10 mt-2"
            >
              {completeAssessment.isPending ? "Generating Report..." : "Generate My Report"}
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
            {completeAssessment.isError && (
              <div className="flex items-center justify-center gap-2 text-sm bg-white/10 border border-white/20 rounded-lg px-4 py-3 mt-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Failed to generate report. Please try again.
              </div>
            )}
          </div>
        ) : (
          <div className="bg-muted/50 border border-dashed rounded-2xl p-6 text-center text-muted-foreground">
            <p className="text-sm">{5 - doneCount} module{5 - doneCount !== 1 ? 's' : ''} remaining — complete all to unlock your report.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
