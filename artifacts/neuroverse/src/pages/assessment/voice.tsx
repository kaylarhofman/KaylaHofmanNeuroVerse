import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveVoiceResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Mic, AlertCircle, CheckCircle2 } from "lucide-react";

export default function AssessmentVoice() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [clarityScore, setClarityScore] = useState([50]);
  const [toneScore, setToneScore] = useState([50]);
  const [selfRating, setSelfRating] = useState(3);
  const [populated, setPopulated] = useState(false);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  useEffect(() => {
    if (assessment?.voiceResult && !populated) {
      setClarityScore([assessment.voiceResult.clarityScore]);
      setToneScore([assessment.voiceResult.toneScore]);
      setPopulated(true);
    }
  }, [assessment, populated]);

  const saveResult = useSaveVoiceResult();

  const handleSubmit = () => {
    saveResult.mutate({
      id: assessmentId,
      data: {
        clarityScore: clarityScore[0],
        toneScore: toneScore[0],
        selfRating,
        passageText: "The quick brown fox jumps over the lazy dog."
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  const alreadySaved = !!assessment?.voiceResult;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" onClick={() => setLocation(`/assessment/${assessmentId}`)} className="-ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold font-playfair" style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Voice & Speech</h1>
            <p className="text-muted-foreground mt-1">Read the passage below aloud at your normal speaking volume and pace.</p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Reading Passage</CardTitle>
            <CardDescription>Read this text clearly and naturally.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-6 rounded-lg text-lg text-center font-serif leading-relaxed italic border">
              "The quick brown fox jumps over the lazy dog."
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Self-Evaluation</CardTitle>
            <CardDescription>Rate your vocal performance today.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Vocal Clarity</Label>
                <span className="text-sm text-muted-foreground">{clarityScore[0]} / 100</span>
              </div>
              <Slider
                value={clarityScore}
                onValueChange={setClarityScore}
                max={100}
                step={1}
              />
              <p className="text-xs text-muted-foreground">0 = Very slurred or muffled, 100 = Perfectly clear</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Tone Stability</Label>
                <span className="text-sm text-muted-foreground">{toneScore[0]} / 100</span>
              </div>
              <Slider
                value={toneScore}
                onValueChange={setToneScore}
                max={100}
                step={1}
              />
              <p className="text-xs text-muted-foreground">0 = Very shaky or weak, 100 = Strong and stable</p>
            </div>

            <div className="space-y-4">
              <Label>Overall Self-Rating (Stars)</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelfRating(star)}
                    className={`p-2 rounded-md border ${selfRating >= star ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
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
