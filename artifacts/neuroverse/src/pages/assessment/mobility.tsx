import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveMobilityResult, getGetAssessmentQueryKey } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

export default function AssessmentMobility() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [gaitScore, setGaitScore] = useState([50]);
  const [balanceScore, setBalanceScore] = useState([50]);
  const [coordinationScore, setCoordinationScore] = useState([50]);
  const [notes, setNotes] = useState("");

  const saveResult = useSaveMobilityResult();

  const handleSubmit = () => {
    saveResult.mutate({
      id: assessmentId,
      data: {
        gaitScore: gaitScore[0],
        balanceScore: balanceScore[0],
        coordinationScore: coordinationScore[0],
        notes
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" onClick={() => setLocation(`/assessment/${assessmentId}`)} className="-ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mobility & Gait</h1>
          <p className="text-muted-foreground mt-1">Evaluate your physical movement and stability.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Self-Evaluation</CardTitle>
            <CardDescription>Based on your typical movement over the past week.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Walking (Gait) Smoothness</Label>
                <span className="text-sm text-muted-foreground">{gaitScore[0]} / 100</span>
              </div>
              <Slider 
                value={gaitScore} 
                onValueChange={setGaitScore} 
                max={100} 
                step={1} 
              />
              <p className="text-xs text-muted-foreground">0 = Very uneven/shuffling, 100 = Perfectly smooth</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Balance</Label>
                <span className="text-sm text-muted-foreground">{balanceScore[0]} / 100</span>
              </div>
              <Slider 
                value={balanceScore} 
                onValueChange={setBalanceScore} 
                max={100} 
                step={1} 
              />
              <p className="text-xs text-muted-foreground">0 = Unsteady/frequent stumbles, 100 = Highly stable</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Fine Motor Coordination</Label>
                <span className="text-sm text-muted-foreground">{coordinationScore[0]} / 100</span>
              </div>
              <Slider 
                value={coordinationScore} 
                onValueChange={setCoordinationScore} 
                max={100} 
                step={1} 
              />
              <p className="text-xs text-muted-foreground">0 = Noticeable tremors/difficulty with small objects, 100 = Precise control</p>
            </div>

            <div className="space-y-2">
              <Label>Additional Notes (Optional)</Label>
              <Textarea 
                placeholder="Notice any specific issues like stiffness on one side, or times of day when mobility changes?" 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>

            <Button onClick={handleSubmit} disabled={saveResult.isPending} className="w-full">
              {saveResult.isPending ? "Saving..." : "Save & Continue"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
