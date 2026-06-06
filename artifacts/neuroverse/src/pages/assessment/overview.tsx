import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessment, getGetAssessmentQueryKey, useCompleteAssessment, getGetAssessmentReportQueryKey, getListAssessmentsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link, useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Circle, ArrowRight, Activity, Mic, Footprints, MousePointerClick, Brain, Dna } from "lucide-react";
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
          <p className="text-muted-foreground mt-1">Complete all 5 modules to receive your report.</p>
        </div>

        <div className="space-y-4">
          {steps.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id);
            const Icon = step.icon;
            
            return (
              <Card key={step.id} className={`transition-colors ${isCompleted ? 'bg-muted/30' : ''}`}>
                <CardContent className="p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${isCompleted ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        {step.title}
                        {isCompleted && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      </h3>
                      <p className="text-sm text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>
                  
                  <Button asChild variant={isCompleted ? "outline" : "default"}>
                    <Link href={step.path}>
                      {isCompleted ? 'Review' : 'Start'} <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {allCompleted && (
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-6 text-center space-y-4 mt-8">
            <h3 className="text-xl font-semibold text-primary">All modules completed</h3>
            <p className="text-primary/80">You are ready to generate your comprehensive assessment report.</p>
            <Button size="lg" onClick={handleComplete} disabled={completeAssessment.isPending}>
              {completeAssessment.isPending ? "Generating..." : "Generate Report"}
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
