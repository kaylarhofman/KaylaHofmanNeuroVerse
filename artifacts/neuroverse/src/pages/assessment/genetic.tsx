import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveGeneticFactors, getGetAssessmentQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Dna } from "lucide-react";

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

        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Dna className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Genetic Risk Factors</h1>
          </div>
          <p className="text-muted-foreground">
            This information helps assess your hereditary risk profile. All data is private and
            only used to generate your report.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Family History</CardTitle>
            <CardDescription>
              Has anyone in your immediate family (parent, sibling, or grandparent) been
              diagnosed with any of the following neurological conditions?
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Personal History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <BoolToggle
              label="Head Injury History"
              description="Have you ever experienced a traumatic brain injury, concussion, or significant head trauma?"
              value={headInjuryHistory}
              onChange={setHeadInjuryHistory}
            />

            <div className="space-y-2 pt-2">
              <label className="text-sm font-medium">Other family neurological conditions</label>
              <Textarea
                placeholder="Describe any other neurological conditions in your family history..."
                value={familyHistoryOther}
                onChange={(e) => setFamilyHistoryOther(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Known genetic markers</label>
              <Textarea
                placeholder="List any known genetic variants or markers (e.g. APOE ε4, LRRK2, SOD1)..."
                value={knownGeneticMarkers}
                onChange={(e) => setKnownGeneticMarkers(e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <div className="bg-muted/50 border rounded-xl p-4 text-sm text-muted-foreground">
          <strong className="text-foreground">Privacy note:</strong> Your genetic information is
          stored securely and is only used to compute your personal risk score. It is never shared
          with third parties.
        </div>

        <Button
          onClick={handleSubmit}
          disabled={saveResult.isPending}
          size="lg"
          className="w-full"
        >
          {saveResult.isPending ? "Saving..." : "Save & Continue"}
        </Button>
      </div>
    </AppLayout>
  );
}
