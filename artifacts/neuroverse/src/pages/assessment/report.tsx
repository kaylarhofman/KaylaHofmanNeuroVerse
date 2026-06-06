import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessmentReport, getGetAssessmentReportQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from "recharts";
import {
  AlertTriangle, CheckCircle2, Info, Mic, Footprints, MousePointerClick,
  Brain, Dna, Download, Share2, LayoutDashboard
} from "lucide-react";

const riskColors = {
  low: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-800" },
  moderate: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", badge: "bg-amber-100 text-amber-800" },
  high: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", badge: "bg-red-100 text-red-800" },
};

const riskIcons = {
  low: CheckCircle2,
  moderate: Info,
  high: AlertTriangle,
};

function scoreColor(score: number | null): string {
  if (score === null) return "#94a3b8";
  if (score >= 70) return "hsl(173, 80%, 30%)";
  if (score >= 40) return "hsl(38, 92%, 50%)";
  return "hsl(0, 70%, 50%)";
}

export default function AssessmentReport() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();

  const { data: report, isLoading, isError } = useGetAssessmentReport(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentReportQueryKey(assessmentId) },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-8">
          <Skeleton className="h-14 w-80" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  if (isError || !report) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto text-center py-24 space-y-4">
          <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold">Report not found</h2>
          <p className="text-muted-foreground">This assessment hasn't been completed yet.</p>
          <Button onClick={() => setLocation(`/assessment/${assessmentId}`)}>
            Return to Assessment
          </Button>
        </div>
      </AppLayout>
    );
  }

  const risk = report.riskLevel as "low" | "moderate" | "high";
  const colors = riskColors[risk] || riskColors.moderate;
  const RiskIcon = riskIcons[risk] || Info;

  const domainData = [
    { name: "Voice", score: report.voiceScore, icon: Mic },
    { name: "Mobility", score: report.mobilityScore, icon: Footprints },
    { name: "Reaction", score: report.reactionScore, icon: MousePointerClick },
    { name: "Memory", score: report.memoryScore, icon: Brain },
    { name: "Genetic Risk", score: report.geneticRiskScore !== null ? (100 - (report.geneticRiskScore ?? 0)) : null, icon: Dna },
  ];

  const radarData = domainData
    .filter((d) => d.score !== null)
    .map((d) => ({ subject: d.name, score: d.score as number, fullMark: 100 }));

  const barData = domainData
    .filter((d) => d.score !== null)
    .map((d) => ({ name: d.name, score: d.score as number }));

  const handleExportCSV = () => {
    const rows = [
      ["NeuroVerse Assessment Report"],
      ["Generated", new Date(report.generatedAt).toLocaleDateString()],
      [""],
      ["Overall Score", report.overallScore.toFixed(1)],
      ["Risk Level", report.riskLevel],
      [""],
      ["Domain", "Score"],
      ...domainData.filter(d => d.score !== null).map(d => [d.name, (d.score as number).toFixed(1)]),
      [""],
      ["Summary"],
      [report.summary],
      [""],
      ["Recommendations"],
      ...((report.recommendations as string[]).map(r => [r])),
    ];

    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neuroverse-report-${assessmentId}-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const generatedDate = new Date(report.generatedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 print:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Assessment Report</h1>
            <p className="text-muted-foreground mt-1">Generated on {generatedDate}</p>
          </div>
          <div className="flex gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => {
              const url = window.location.href;
              navigator.clipboard?.writeText(url).catch(() => {});
            }}>
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
          </div>
        </div>

        <Card className={`${colors.bg} ${colors.border} border-2`}>
          <CardContent className="p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <RiskIcon className={`w-6 h-6 ${colors.text}`} />
                  <span className={`text-sm font-semibold uppercase tracking-wide ${colors.text}`}>
                    {risk === "low" ? "Low Risk" : risk === "moderate" ? "Moderate Risk" : "Elevated Risk"}
                  </span>
                </div>
                <p className="text-foreground leading-relaxed">{report.summary}</p>
              </div>
              <div className="text-center shrink-0">
                <div
                  className="text-6xl font-bold font-mono"
                  style={{ color: scoreColor(report.overallScore) }}
                >
                  {report.overallScore.toFixed(0)}
                </div>
                <div className="text-sm text-muted-foreground mt-1">/ 100 overall</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Domain Scores</CardTitle>
              <CardDescription>Performance across all 5 assessment areas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {domainData.map(({ name, score, icon: Icon }) => (
                  <div key={name} className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-muted shrink-0">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">{name}</span>
                        <span className="text-sm font-mono" style={{ color: scoreColor(score) }}>
                          {score !== null ? score.toFixed(1) : "—"}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        {score !== null && (
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${score}%`, backgroundColor: scoreColor(score) }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Radar Overview</CardTitle>
              <CardDescription>Visual summary of domain performance</CardDescription>
            </CardHeader>
            <CardContent>
              {radarData.length >= 3 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="hsl(173, 80%, 30%)"
                      fill="hsl(173, 80%, 30%)"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                  At least 3 domains needed for radar chart
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(1)}`, "Score"]}
                  contentStyle={{ borderRadius: "8px", border: "1px solid hsl(var(--border))" }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={scoreColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>Personalized guidance based on your assessment results</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(report.recommendations as string[]).map((rec, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">{rec}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="bg-muted/50 border rounded-xl p-4 text-sm text-muted-foreground print:hidden">
          <strong className="text-foreground">Medical disclaimer:</strong> This report is for
          informational purposes only and does not constitute medical advice. Please consult a
          qualified healthcare professional for diagnosis and treatment recommendations.
        </div>

        <div className="flex gap-3 print:hidden">
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
            className="flex-1 sm:flex-none"
          >
            <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
