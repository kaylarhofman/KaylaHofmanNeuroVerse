import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveGeneticFactors, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2, BookOpen, Users } from "lucide-react";

const TEAL = "#4DB8AF";
const PINK = "#E8A0B4";

type Rating = "never" | "sometimes" | "often" | "always";

interface TeacherInput {
  respondentType: "parent" | "teacher" | "both";
  attentionRating: Rating;
  impulsivityRating: Rating;
  socialRating: Rating;
  motorRating: Rating;
  communicationRating: Rating;
  academicConcerns: string;
  behavioralConcerns: string;
  strengths: string;
  otherNotes: string;
}

const defaultTeacherInput = (): TeacherInput => ({
  respondentType: "parent",
  attentionRating: "sometimes",
  impulsivityRating: "sometimes",
  socialRating: "sometimes",
  motorRating: "sometimes",
  communicationRating: "sometimes",
  academicConcerns: "",
  behavioralConcerns: "",
  strengths: "",
  otherNotes: "",
});

const RATINGS: { value: Rating; label: string }[] = [
  { value: "never", label: "Never" },
  { value: "sometimes", label: "Sometimes" },
  { value: "often", label: "Often" },
  { value: "always", label: "Always" },
];

function RatingSelector({ label, value, onChange }: { label: string; value: Rating; onChange: (r: Rating) => void }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-foreground">{label}</Label>
      <div className="flex gap-2 flex-wrap">
        {RATINGS.map(r => (
          <button
            key={r.value}
            type="button"
            onClick={() => onChange(r.value)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-all ${
              value === r.value
                ? "text-white border-transparent font-medium shadow-sm"
                : "bg-background border-border text-muted-foreground hover:border-teal/50"
            }`}
            style={value === r.value ? { background: `linear-gradient(135deg, ${TEAL}, ${PINK})` } : {}}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AssessmentTeacher() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<TeacherInput>(defaultTeacherInput());
  const [populated, setPopulated] = useState(false);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) },
  });

  useEffect(() => {
    if (assessment && !populated) {
      try {
        const parsed = JSON.parse(assessment.geneticFactors?.familyHistoryOther ?? "{}");
        if (parsed.__teacherInput) {
          setForm({ ...defaultTeacherInput(), ...parsed.__teacherInput });
        }
      } catch {}
      setPopulated(true);
    }
  }, [assessment, populated]);

  const saveResult = useSaveGeneticFactors();

  const handleSubmit = () => {
    let existingParsed: Record<string, unknown> = {};
    try {
      existingParsed = JSON.parse(assessment?.geneticFactors?.familyHistoryOther ?? "{}");
    } catch {}

    const merged = { ...existingParsed, __teacherInput: form };
    const gf = assessment?.geneticFactors;

    saveResult.mutate(
      {
        id: assessmentId,
        data: {
          familyHistoryAls: gf?.familyHistoryAls ?? false,
          familyHistoryParkinsons: gf?.familyHistoryParkinsons ?? false,
          familyHistoryAlzheimers: gf?.familyHistoryAlzheimers ?? false,
          familyHistoryMs: gf?.familyHistoryMs ?? false,
          headInjuryHistory: gf?.headInjuryHistory ?? false,
          familyHistoryOther: JSON.stringify(merged),
          knownGeneticMarkers: gf?.knownGeneticMarkers ?? undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
          setLocation(`/assessment/${assessmentId}`);
        },
      }
    );
  };

  const alreadySaved = (() => {
    try {
      const parsed = JSON.parse(assessment?.geneticFactors?.familyHistoryOther ?? "{}");
      return !!parsed.__teacherInput;
    } catch {
      return false;
    }
  })();

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" onClick={() => setLocation(`/assessment/${assessmentId}`)} className="-ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div className="flex items-center gap-3">
          <div>
            <h1
              className="text-3xl font-bold font-playfair"
              style={{ background: `linear-gradient(to right, ${TEAL}, ${PINK})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
            >
              Teacher & Parent Input
            </h1>
            <p className="text-muted-foreground mt-1">
              Behavioral observations from guardians and teachers add crucial context to your child's neurological assessment.
            </p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-4 h-4" /> Who is completing this?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              {(["parent", "teacher", "both"] as const).map(t => (
                <Button
                  key={t}
                  type="button"
                  variant={form.respondentType === t ? "default" : "outline"}
                  onClick={() => setForm(f => ({ ...f, respondentType: t }))}
                  className="flex-1"
                  style={form.respondentType === t ? { background: `linear-gradient(135deg, ${TEAL}, ${TEAL}cc)` } : {}}
                >
                  {t === "both" ? "Parent & Teacher" : t.charAt(0).toUpperCase() + t.slice(1)}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Behavioral Observations</CardTitle>
            <CardDescription>
              Rate how frequently you observe each behavior. These ratings help calibrate the child's assessment results.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <RatingSelector
              label="Has difficulty sustaining attention on tasks"
              value={form.attentionRating}
              onChange={v => setForm(f => ({ ...f, attentionRating: v }))}
            />
            <RatingSelector
              label="Acts impulsively without thinking"
              value={form.impulsivityRating}
              onChange={v => setForm(f => ({ ...f, impulsivityRating: v }))}
            />
            <RatingSelector
              label="Has difficulty with peer social interactions"
              value={form.socialRating}
              onChange={v => setForm(f => ({ ...f, socialRating: v }))}
            />
            <RatingSelector
              label="Shows motor coordination difficulties"
              value={form.motorRating}
              onChange={v => setForm(f => ({ ...f, motorRating: v }))}
            />
            <RatingSelector
              label="Has challenges with verbal communication"
              value={form.communicationRating}
              onChange={v => setForm(f => ({ ...f, communicationRating: v }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Detailed Observations
            </CardTitle>
            <CardDescription>Open-ended notes shared directly with the reviewing clinician.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Academic or learning concerns</Label>
              <Textarea
                placeholder="Describe any concerns with reading, writing, math, memory, or classroom participation…"
                value={form.academicConcerns}
                onChange={e => setForm(f => ({ ...f, academicConcerns: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Behavioral or emotional concerns</Label>
              <Textarea
                placeholder="Describe any behavioral patterns, emotional regulation difficulties, or anxiety…"
                value={form.behavioralConcerns}
                onChange={e => setForm(f => ({ ...f, behavioralConcerns: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Notable strengths</Label>
              <Textarea
                placeholder="What does the child do well? What are their strengths and positive traits?"
                value={form.strengths}
                onChange={e => setForm(f => ({ ...f, strengths: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Additional notes (optional)</Label>
              <Textarea
                placeholder="Any other observations or context you'd like to share with the clinician…"
                value={form.otherNotes}
                onChange={e => setForm(f => ({ ...f, otherNotes: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="space-y-3 pt-2">
              <Button
                onClick={handleSubmit}
                disabled={saveResult.isPending}
                className="w-full"
                style={{ background: `linear-gradient(135deg, ${TEAL}, ${TEAL}cc)` }}
              >
                {saveResult.isPending ? "Saving…" : alreadySaved ? "Update & Continue" : "Save & Continue"}
              </Button>
              {saveResult.isError && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Failed to save. Please check your connection and try again.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
