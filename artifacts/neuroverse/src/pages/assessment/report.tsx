import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAssessmentReport, getGetAssessmentReportQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from "recharts";
import {
  AlertTriangle, CheckCircle2, Info, Mic, Footprints, MousePointerClick,
  Brain, Dna, Download, Share2, LayoutDashboard
} from "lucide-react";

const TEAL = "#4DB8AF";
const PINK = "#E8A0B4";

const riskConfig = {
  low:      { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", label: "Low Risk",      icon: CheckCircle2 },
  moderate: { bg: "bg-amber-50",   border: "border-amber-200",   text: "text-amber-700",   label: "Moderate Risk", icon: Info },
  high:     { bg: "bg-red-50",     border: "border-red-200",     text: "text-red-700",     label: "Elevated Risk", icon: AlertTriangle },
};

function scoreColor(score: number | null): string {
  if (score === null) return "#94a3b8";
  if (score >= 70) return TEAL;
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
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
          <h2 className="text-xl font-semibold font-playfair">Report not found</h2>
          <p className="text-muted-foreground">This assessment hasn't been completed yet.</p>
          <Button onClick={() => setLocation(`/assessment/${assessmentId}`)}>Return to Assessment</Button>
        </div>
      </AppLayout>
    );
  }

  const risk = report.riskLevel as "low" | "moderate" | "high";
  const cfg = riskConfig[risk] ?? riskConfig.moderate;
  const RiskIcon = cfg.icon;

  const domainData = [
    { name: "Voice",       score: report.voiceScore,    icon: Mic },
    { name: "Mobility",    score: report.mobilityScore, icon: Footprints },
    { name: "Reaction",    score: report.reactionScore, icon: MousePointerClick },
    { name: "Memory",      score: report.memoryScore,   icon: Brain },
    { name: "Genetic Risk",score: report.geneticRiskScore !== null ? (100 - (report.geneticRiskScore ?? 0)) : null, icon: Dna },
  ];

  const radarData = domainData.filter(d => d.score !== null).map(d => ({
    subject: d.name, score: d.score as number, fullMark: 100
  }));
  const barData = domainData.filter(d => d.score !== null).map(d => ({
    name: d.name, score: d.score as number
  }));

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

  const generatedDate = new Date(report.generatedAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 print:space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              Health Report
            </h1>
            <p className="text-muted-foreground mt-1">Generated on {generatedDate}</p>
          </div>
          <div className="flex gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigator.clipboard?.writeText(window.location.href).catch(() => {})}>
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
          </div>
        </div>

        {/* Score hero */}
        <div
          className="rounded-3xl p-8 text-white shadow-xl"
          style={{ background: `linear-gradient(135deg, ${TEAL} 0%, ${PINK} 100%)` }}
        >
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <RiskIcon className="w-5 h-5 text-white/80" />
                <span className="text-sm font-semibold uppercase tracking-widest text-white/80">{cfg.label}</span>
              </div>
              <p className="text-white/90 leading-relaxed">{report.summary}</p>
            </div>
            <div className="text-center shrink-0">
              <div className="text-7xl font-bold font-mono text-white drop-shadow">
                {report.overallScore.toFixed(0)}
              </div>
              <div className="text-white/70 text-sm mt-1">/ 100 overall</div>
            </div>
          </div>
        </div>

        {/* Domain scores + radar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="h-1" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
            <CardHeader>
              <CardTitle className="font-playfair">Domain Scores</CardTitle>
              <CardDescription>Performance across all 5 assessment areas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {domainData.map(({ name, score, icon: Icon }) => (
                <div key={name} className="flex items-center gap-3">
                  <div className="p-1.5 rounded-lg shrink-0" style={{ background: `${TEAL}15` }}>
                    <Icon className="w-4 h-4" style={{ color: TEAL }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{name}</span>
                      <span className="text-sm font-mono font-semibold" style={{ color: scoreColor(score ?? null) }}>
                        {score != null ? score.toFixed(1) : "—"}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      {score !== null && (
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${score}%`,
                            background: `linear-gradient(to right, ${TEAL}, ${PINK})`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="h-1" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
            <CardHeader>
              <CardTitle className="font-playfair">Radar Overview</CardTitle>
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
                      stroke={TEAL}
                      fill={TEAL}
                      fillOpacity={0.2}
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

        {/* Bar chart */}
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
          <CardHeader>
            <CardTitle className="font-playfair">Score Breakdown</CardTitle>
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
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {barData.map((_, index) => (
                    <Cell key={index} fill={index % 2 === 0 ? TEAL : PINK} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1" style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})` }} />
          <CardHeader>
            <CardTitle className="font-playfair">Recommendations</CardTitle>
            <CardDescription>Personalised guidance based on your assessment results</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {(report.recommendations as string[]).map((rec, i) => (
                <li key={i} className="flex gap-4">
                  <span
                    className="flex-shrink-0 w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5"
                    style={{ background: `linear-gradient(135deg, ${TEAL}, ${PINK})` }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">{rec}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <div
          className="rounded-2xl p-5 text-sm text-muted-foreground print:hidden"
          style={{ background: `${TEAL}08`, border: `1px solid ${TEAL}22` }}
        >
          <strong className="text-foreground">Medical disclaimer:</strong> This report is for informational purposes
          only and does not constitute medical advice. Please consult a qualified healthcare professional for diagnosis
          and treatment recommendations.
        </div>

        {/* Footer action */}
        <div className="flex gap-3 print:hidden pb-4">
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
          >
            <LayoutDashboard className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
