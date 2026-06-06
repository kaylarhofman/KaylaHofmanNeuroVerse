import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveMobilityResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";

interface ActivityAnswers {
  stepsPerDay: string;
  walkingDistance: string;
  walkingAid: string;
  fallsPastMonth: string;
  stairsDifficulty: string;
  additionalNotes: string;
}

const defaultActivity: ActivityAnswers = {
  stepsPerDay: "",
  walkingDistance: "",
  walkingAid: "",
  fallsPastMonth: "",
  stairsDifficulty: "",
  additionalNotes: "",
};

function serializeNotes(activity: ActivityAnswers): string {
  return JSON.stringify(activity);
}

function deserializeNotes(raw: string | null | undefined): ActivityAnswers {
  if (!raw) return defaultActivity;
  try {
    const parsed = JSON.parse(raw);
    return { ...defaultActivity, ...parsed };
  } catch {
    return { ...defaultActivity, additionalNotes: raw };
  }
}

type RadioGroupProps = {
  label: string;
  hint?: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
};

function RadioGroup({ label, hint, options, value, onChange }: RadioGroupProps) {
  return (
    <div className="space-y-3">
      <div>
        <Label className="text-sm font-medium">{label}</Label>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-4 py-2 rounded-full text-sm border transition-all ${
              value === opt
                ? "bg-teal text-white border-teal font-medium shadow-sm"
                : "bg-background border-border text-muted-foreground hover:border-teal/50 hover:text-foreground"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AssessmentMobility() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [gaitScore, setGaitScore] = useState([50]);
  const [balanceScore, setBalanceScore] = useState([50]);
  const [coordinationScore, setCoordinationScore] = useState([50]);
  const [activity, setActivity] = useState<ActivityAnswers>(defaultActivity);
  const [populated, setPopulated] = useState(false);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  useEffect(() => {
    if (assessment?.mobilityResult && !populated) {
      setGaitScore([assessment.mobilityResult.gaitScore]);
      setBalanceScore([assessment.mobilityResult.balanceScore]);
      setCoordinationScore([assessment.mobilityResult.coordinationScore]);
      setActivity(deserializeNotes(assessment.mobilityResult.notes));
      setPopulated(true);
    }
  }, [assessment, populated]);

  const setField = (key: keyof ActivityAnswers) => (val: string) =>
    setActivity(a => ({ ...a, [key]: val }));

  const saveResult = useSaveMobilityResult();

  const handleSubmit = () => {
    saveResult.mutate({
      id: assessmentId,
      data: {
        gaitScore: gaitScore[0],
        balanceScore: balanceScore[0],
        coordinationScore: coordinationScore[0],
        notes: serializeNotes(activity),
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  const alreadySaved = !!assessment?.mobilityResult;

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
              style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
            >
              Mobility & Gait
            </h1>
            <p className="text-muted-foreground mt-1">Evaluate your physical movement, activity levels, and stability.</p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        {/* Daily Activity Questions */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Activity</CardTitle>
            <CardDescription>Answer based on your typical day over the past week.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-7">
            <RadioGroup
              label="How many steps do you typically walk per day?"
              hint="Estimate based on a phone pedometer, smartwatch, or general sense."
              options={["Under 2,000", "2,000–5,000", "5,000–8,000", "8,000–12,000", "Over 12,000"]}
              value={activity.stepsPerDay}
              onChange={setField("stepsPerDay")}
            />

            <RadioGroup
              label="How far can you walk before needing to stop and rest?"
              options={["Under 100 yards", "100–500 yards", "500 yards–½ mile", "½–3 miles", "More than 3 miles"]}
              value={activity.walkingDistance}
              onChange={setField("walkingDistance")}
            />

            <RadioGroup
              label="Do you use any walking aids?"
              options={["None", "Cane", "Walker / Rollator", "Wheelchair"]}
              value={activity.walkingAid}
              onChange={setField("walkingAid")}
            />

            <RadioGroup
              label="How many times have you fallen in the past month?"
              options={["0 times", "1 time", "2 times", "3 or more"]}
              value={activity.fallsPastMonth}
              onChange={setField("fallsPastMonth")}
            />

            <RadioGroup
              label="How much difficulty do you have with stairs?"
              options={["No difficulty", "Mild difficulty", "Moderate difficulty", "I avoid stairs"]}
              value={activity.stairsDifficulty}
              onChange={setField("stairsDifficulty")}
            />
          </CardContent>
        </Card>

        {/* Self-Evaluation Sliders */}
        <Card>
          <CardHeader>
            <CardTitle>Self-Evaluation</CardTitle>
            <CardDescription>Rate your movement quality over the past week.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Walking (Gait) Smoothness</Label>
                <span className="text-sm text-muted-foreground">{gaitScore[0]} / 100</span>
              </div>
              <Slider value={gaitScore} onValueChange={setGaitScore} max={100} step={1} />
              <p className="text-xs text-muted-foreground">0 = Very uneven/shuffling, 100 = Perfectly smooth</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Balance</Label>
                <span className="text-sm text-muted-foreground">{balanceScore[0]} / 100</span>
              </div>
              <Slider value={balanceScore} onValueChange={setBalanceScore} max={100} step={1} />
              <p className="text-xs text-muted-foreground">0 = Unsteady/frequent stumbles, 100 = Highly stable</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Fine Motor Coordination</Label>
                <span className="text-sm text-muted-foreground">{coordinationScore[0]} / 100</span>
              </div>
              <Slider value={coordinationScore} onValueChange={setCoordinationScore} max={100} step={1} />
              <p className="text-xs text-muted-foreground">0 = Noticeable tremors/difficulty with small objects, 100 = Precise control</p>
            </div>

            <div className="space-y-2">
              <Label>Additional Notes (Optional)</Label>
              <Textarea
                placeholder="e.g. stiffness on one side, worse in the mornings, numbness in feet…"
                value={activity.additionalNotes}
                onChange={e => setField("additionalNotes")(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-3">
              <Button onClick={handleSubmit} disabled={saveResult.isPending} className="w-full">
                {saveResult.isPending ? "Saving..." : alreadySaved ? "Update & Continue" : "Save & Continue"}
              </Button>
              {saveResult.isError && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Failed to save results. Please check your connection and try again.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
