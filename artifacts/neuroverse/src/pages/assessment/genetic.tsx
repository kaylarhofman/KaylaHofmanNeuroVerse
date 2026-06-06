import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveGeneticFactors, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Dna, AlertCircle, CheckCircle2 } from "lucide-react";

interface BoolToggleProps {
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

function BoolToggle({ label, description, value, onChange }: BoolToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div>
        <p className="font-medium text-sm">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex gap-2 shrink-0">
        <Button
          type="button"
          size="sm"
          variant={value ? "default" : "outline"}
          onClick={() => onChange(true)}
          className="w-16"
        >
          Yes
        </Button>
        <Button
          type="button"
          size="sm"
          variant={!value ? "default" : "outline"}
          onClick={() => onChange(false)}
          className="w-16"
        >
          No
        </Button>
      </div>
    </div>
  );
}

export default function AssessmentGenetic() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [familyHistoryAls, setFamilyHistoryAls] = useState(false);
  const [familyHistoryParkinsons, setFamilyHistoryParkinsons] = useState(false);
  const [familyHistoryAlzheimers, setFamilyHistoryAlzheimers] = useState(false);
  const [familyHistoryMs, setFamilyHistoryMs] = useState(false);
  const [headInjuryHistory, setHeadInjuryHistory] = useState(false);
  const [familyHistoryOther, setFamilyHistoryOther] = useState("");
  const [knownGeneticMarkers, setKnownGeneticMarkers] = useState("");
  const [populated, setPopulated] = useState(false);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  useEffect(() => {
    if (assessment?.geneticFactors && !populated) {
      const g = assessment.geneticFactors;
      setFamilyHistoryAls(g.familyHistoryAls);
      setFamilyHistoryParkinsons(g.familyHistoryParkinsons);
      setFamilyHistoryAlzheimers(g.familyHistoryAlzheimers);
      setFamilyHistoryMs(g.familyHistoryMs);
      setHeadInjuryHistory(g.headInjuryHistory);
      if (g.familyHistoryOther) setFamilyHistoryOther(g.familyHistoryOther);
      if (g.knownGeneticMarkers) setKnownGeneticMarkers(g.knownGeneticMarkers);
      setPopulated(true);
    }
  }, [assessment, populated]);

  const saveResult = useSaveGeneticFactors();

  const handleSubmit = () => {
    saveResult.mutate(
      {
        id: assessmentId,
        data: {
          familyHistoryAls,
          familyHistoryParkinsons,
          familyHistoryAlzheimers,
          familyHistoryMs,
          headInjuryHistory,
          familyHistoryOther: familyHistoryOther || undefined,
          knownGeneticMarkers: knownGeneticMarkers || undefined,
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

  const alreadySaved = !!assessment?.geneticFactors;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button
          variant="ghost"
          onClick={() => setLocation(`/assessment/${assessmentId}`)}
          className="-ml-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold font-playfair flex items-center gap-2" style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Genetic Risk Factors
            </h1>
            <p className="text-muted-foreground mt-1">This information is confidential and only used to generate your report.</p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Family History</CardTitle>
            <CardDescription>
              Do any immediate family members (parents, siblings) have a history of these conditions?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BoolToggle
              label="ALS (Amyotrophic Lateral Sclerosis)"
              description="Also known as Lou Gehrig's disease"
              value={familyHistoryAls}
              onChange={setFamilyHistoryAls}
            />
            <BoolToggle
              label="Parkinson's Disease"
              value={familyHistoryParkinsons}
              onChange={setFamilyHistoryParkinsons}
            />
            <BoolToggle
              label="Alzheimer's Disease"
              value={familyHistoryAlzheimers}
              onChange={setFamilyHistoryAlzheimers}
            />
            <BoolToggle
              label="Multiple Sclerosis (MS)"
              value={familyHistoryMs}
              onChange={setFamilyHistoryMs}
            />
            <BoolToggle
              label="Head Injury History"
              description="Significant head trauma (TBI, concussion) in your own history"
              value={headInjuryHistory}
              onChange={setHeadInjuryHistory}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Details (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Other family history</label>
              <Textarea
                placeholder="Any other neurological conditions in the family not listed above..."
                value={familyHistoryOther}
                onChange={(e) => setFamilyHistoryOther(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Known genetic markers</label>
              <Textarea
                placeholder="If you've had genetic testing, list any relevant markers (e.g., APOE ε4, SOD1)..."
                value={knownGeneticMarkers}
                onChange={(e) => setKnownGeneticMarkers(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleSubmit}
                disabled={saveResult.isPending}
                className="w-full"
              >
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
