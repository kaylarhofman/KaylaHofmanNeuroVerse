import { AppLayout } from "@/components/layout/AppLayout";
import { useListAssessments } from "@workspace/api-client-react";
import { useCreateAssessment } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Brain, Activity, Clock, TrendingUp, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { useEdition } from "@/contexts/edition";

const riskScore = (level: string | null | undefined) =>
  level === "low" ? 1 : level === "moderate" ? 2 : level === "high" ? 3 : null;

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";

  const { data: allAssessments, isLoading: loadingAssessments } = useListAssessments();
  const createAssessment = useCreateAssessment();

  const assessments = allAssessments?.filter(a => a.edition === edition) ?? [];

  const completedAssessments = assessments.filter(a => a.status === "completed");
  const latestRiskLevel = completedAssessments[0]?.riskLevel ?? null;

  const riskTrend = (() => {
    if (completedAssessments.length < 2) return null;
    const latest = riskScore(completedAssessments[0].riskLevel);
    const prev = riskScore(completedAssessments[1].riskLevel);
    if (latest === null || prev === null) return null;
    if (latest < prev) return "improving";
    if (latest > prev) return "worsening";
    return "stable";
  })();

  const handleCreateAssessment = () => {
    createAssessment.mutate({ data: { edition } }, {
      onSuccess: (newAssessment) => {
        setLocation(`/assessment/${newAssessment.id}`);
      }
    });
  };

  const getRiskBadge = (level: string | null | undefined) => {
    switch (level) {
      case "low": return "text-emerald-700 bg-emerald-50 border-emerald-200";
      case "moderate": return "text-amber-700 bg-amber-50 border-amber-200";
      case "high": return "text-red-700 bg-red-50 border-red-200";
      default: return "text-muted-foreground bg-muted border-muted-foreground/20";
    }
  };

  const statCards = [
    {
      label: "Total Assessments",
      value: loadingAssessments ? "—" : assessments.length,
      sub: `${completedAssessments.length} completed`,
      icon: Activity,
      gradient: "from-teal to-teal/60",
    },
    {
      label: "Latest Risk Level",
      value: latestRiskLevel ? (
        <span className={
          latestRiskLevel === "low" ? "text-emerald-600" :
          latestRiskLevel === "moderate" ? "text-amber-600" :
          "text-red-600"
        }>
          {latestRiskLevel.charAt(0).toUpperCase() + latestRiskLevel.slice(1)}
        </span>
      ) : "—",
      sub: "Most recent completed",
      icon: Brain,
      gradient: "from-pink to-pink/60",
    },
    {
      label: "Risk Trend",
      value: riskTrend ?? "—",
      sub: "Across assessments",
      icon: TrendingUp,
      gradient: "from-teal/80 to-pink/80",
    },
  ];

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1
              className="text-4xl font-bold font-playfair"
              style={{
                background: "linear-gradient(to right, #4DB8AF, #E8A0B4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPediatric ? "Pediatric assessments at a glance." : "Your neurological health at a glance."}
            </p>
          </div>
          <Button
            onClick={handleCreateAssessment}
            disabled={createAssessment.isPending}
            size="lg"
            className="shadow-sm"
            style={{ background: "linear-gradient(135deg, #4DB8AF, #7abfba)" }}
          >
            <Plus className="w-5 h-5 mr-2" />
            {createAssessment.isPending ? "Creating..." : "Start New Assessment"}
          </Button>
        </div>

        {/* Stat Cards */}
        {loadingAssessments ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {statCards.map(({ label, value, sub, icon: Icon, gradient }) => (
              <Card key={label} className="overflow-hidden border-0 shadow-sm">
                <div className="h-1.5 w-full" style={{ background: `linear-gradient(to right, #4DB8AF, #E8A0B4)` }} />
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 pt-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                  <div className={`p-2 rounded-xl bg-gradient-to-br ${gradient} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">{value}</div>
                  <p className="text-xs text-muted-foreground mt-1 capitalize">{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Assessments List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold font-playfair text-foreground">Recent Assessments</h2>

          {loadingAssessments ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
            </div>
          ) : assessments && assessments.length > 0 ? (
            <div className="bg-card border rounded-2xl overflow-hidden shadow-sm divide-y divide-border">
              {assessments.slice(0, 5).map(assessment => (
                <div
                  key={assessment.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="p-2.5 rounded-xl shrink-0"
                      style={{
                        background: assessment.status === "completed"
                          ? "linear-gradient(135deg, #4DB8AF22, #4DB8AF44)"
                          : "hsl(var(--muted))",
                      }}
                    >
                      {assessment.status === "completed" ? (
                        <CheckCircle2 className="w-5 h-5 text-teal" />
                      ) : (
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">
                        {format(new Date(assessment.createdAt), "MMMM d, yyyy")}
                      </h4>
                      <div className="flex items-center gap-3 mt-0.5 text-sm text-muted-foreground">
                        <span className="capitalize">{assessment.status.replace("_", " ")}</span>
                        {assessment.status === "in_progress" && (
                          <>
                            <span>&bull;</span>
                            <span>{assessment.stepsCompleted.length} / {assessment.edition === "pediatrics" ? 6 : 5} steps done</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {assessment.status === "completed" && assessment.riskLevel && (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskBadge(assessment.riskLevel)}`}>
                        {assessment.riskLevel} risk
                      </span>
                    )}
                    <Link
                      href={assessment.status === "completed" ? `/assessment/${assessment.id}/report` : `/assessment/${assessment.id}`}
                      className="ml-auto sm:ml-0 inline-flex items-center justify-center rounded-xl text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 transition-colors"
                    >
                      {assessment.status === "completed" ? "View Report" : "Continue"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed p-12 text-center space-y-4" style={{ borderColor: "#4DB8AF44" }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ background: "linear-gradient(135deg, #4DB8AF22, #E8A0B422)" }}
              >
                <Activity className="w-7 h-7 text-teal" />
              </div>
              <h3 className="text-xl font-semibold font-playfair">
                {isPediatric ? "No pediatric assessments yet" : "No assessments yet"}
              </h3>
              <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                {isPediatric
                  ? "Start your child's first assessment to begin tracking neurological development."
                  : "Start your first assessment to begin tracking your brain health and receive personalized insights."}
              </p>
              <Button
                onClick={handleCreateAssessment}
                disabled={createAssessment.isPending}
                style={{ background: "linear-gradient(135deg, #4DB8AF, #7abfba)" }}
              >
                Start Your First Assessment
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
