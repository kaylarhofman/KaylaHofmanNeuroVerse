import { AppLayout } from "@/components/layout/AppLayout";
import { useGetDashboardSummary, useListAssessments, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useCreateAssessment } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Brain, Activity, Clock, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  const { data: assessments, isLoading: loadingAssessments } = useListAssessments();
  const createAssessment = useCreateAssessment();

  const handleCreateAssessment = () => {
    createAssessment.mutate(undefined, {
      onSuccess: (newAssessment) => {
        setLocation(`/assessment/${newAssessment.id}`);
      }
    });
  };

  const getRiskColor = (level: string | null | undefined) => {
    switch(level) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'moderate': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-muted-foreground bg-muted border-muted-foreground/20';
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Overview of your neurological health tracking.</p>
          </div>
          <Button 
            onClick={handleCreateAssessment} 
            disabled={createAssessment.isPending}
            size="lg"
            className="shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" />
            Start New Assessment
          </Button>
        </div>

        {loadingSummary ? (
          <div className="grid gap-6 md:grid-cols-3">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Assessments</CardTitle>
                <Activity className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summary?.totalAssessments || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.completedAssessments || 0} completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Latest Risk Level</CardTitle>
                <Brain className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className={`text-2xl font-bold capitalize ${
                    summary?.latestRiskLevel === 'low' ? 'text-green-600' :
                    summary?.latestRiskLevel === 'moderate' ? 'text-amber-600' :
                    summary?.latestRiskLevel === 'high' ? 'text-red-600' : 'text-muted-foreground'
                  }`}>
                    {summary?.latestRiskLevel || 'No Data'}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on your most recent complete assessment
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Risk Trend</CardTitle>
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">
                  {summary?.riskTrend ? summary.riskTrend.replace('_', ' ') : 'Insufficient Data'}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Over all completed assessments
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Recent Assessments</h2>
          
          {loadingAssessments ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : assessments && assessments.length > 0 ? (
            <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
              <div className="divide-y divide-border">
                {assessments.slice(0, 5).map(assessment => (
                  <div key={assessment.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full shrink-0">
                        {assessment.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                        ) : (
                          <Clock className="w-5 h-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">
                          {format(new Date(assessment.createdAt), 'MMMM d, yyyy')}
                        </h4>
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="capitalize">{assessment.status.replace('_', ' ')}</span>
                          {assessment.status === 'in_progress' && (
                            <>
                              <span>&bull;</span>
                              <span>{assessment.stepsCompleted.length} / 5 steps</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 w-full sm:w-auto mt-2 sm:mt-0">
                      {assessment.status === 'completed' && assessment.riskLevel && (
                        <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getRiskColor(assessment.riskLevel)}`}>
                          {assessment.riskLevel} risk
                        </div>
                      )}
                      <Link 
                        href={assessment.status === 'completed' ? `/assessment/${assessment.id}/report` : `/assessment/${assessment.id}`}
                        className="ml-auto sm:ml-0 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
                      >
                        {assessment.status === 'completed' ? 'View Report' : 'Continue'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Activity className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No assessments yet</h3>
                <p className="text-muted-foreground mt-2 max-w-sm mb-6">
                  Start your first assessment to begin tracking your brain health and receive personalized insights.
                </p>
                <Button onClick={handleCreateAssessment} disabled={createAssessment.isPending}>
                  Start Your First Assessment
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
