import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveReactionResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { useEdition } from "@/contexts/edition";

type TestState = 'idle' | 'waiting' | 'ready' | 'finished';

export default function AssessmentReaction() {
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [testState, setTestState] = useState<TestState>('idle');
  const [trial, setTrial] = useState(0);
  const [results, setResults] = useState<number[]>([]);

  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  const saveResult = useSaveReactionResult();

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startTrial = () => {
    setTestState('waiting');
    const delay = Math.random() * 3000 + 1000;
    timeoutRef.current = setTimeout(() => {
      setTestState('ready');
      startTimeRef.current = Date.now();
    }, delay);
  };

  const handleTargetClick = () => {
    if (testState === 'waiting') {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      alert("Too early! Wait for the color to change.");
      setTestState('idle');
      return;
    }

    if (testState === 'ready') {
      const rt = Date.now() - startTimeRef.current;
      const newResults = [...results, rt];
      setResults(newResults);

      if (newResults.length < 3) {
        setTestState('idle');
        setTrial(newResults.length);
      } else {
        setTestState('finished');
      }
    }
  };

  const handleSubmit = () => {
    if (results.length < 3) return;
    saveResult.mutate({
      id: assessmentId,
      data: {
        test1Ms: results[0],
        test2Ms: results[1],
        test3Ms: results[2]
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  const alreadySaved = !!assessment?.reactionResult;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" onClick={() => setLocation(`/assessment/${assessmentId}`)} className="-ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold font-playfair" style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {isPediatric ? "Bubble Pop Reaction" : "Reaction Time"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPediatric ? "Pop the bubble as fast as you can when it changes color — 3 rounds!" : "Test your visual reflex speed."}
            </p>
          </div>
          {alreadySaved && testState === 'idle' && results.length === 0 && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Previously saved — retaking will update your score
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? `🫧 Round ${Math.min(trial + 1, 3)} of 3` : `Test ${Math.min(trial + 1, 3)} of 3`}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Wait for the bubble to turn green — then pop it as fast as you can! Don't tap too early!"
                : "Click the large box as soon as it turns vibrant teal. If you click too early, the trial will reset."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">

            {testState === 'finished' ? (
              <div className="text-center py-8 space-y-6">
                <h3 className="text-xl font-semibold text-primary">
                  {isPediatric ? "🎉 Amazing job!" : "Test Complete"}
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {results.map((rt, i) => (
                    <div key={i} className="bg-muted p-4 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">{isPediatric ? `Pop ${i + 1}` : `Trial ${i + 1}`}</div>
                      <div className="text-2xl font-mono">{rt} <span className="text-sm">ms</span></div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground mb-1">{isPediatric ? "Average speed" : "Average"}</div>
                  <div className="text-3xl font-mono font-bold">
                    {Math.round(results.reduce((a, b) => a + b, 0) / 3)} <span className="text-xl">ms</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <Button onClick={handleSubmit} disabled={saveResult.isPending} size="lg" className="w-full">
                    {saveResult.isPending ? "Saving..." : alreadySaved ? "Update & Continue" : "Save & Continue"}
                  </Button>
                  {saveResult.isError && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Failed to save results. Please check your connection and try again.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                {alreadySaved && results.length === 0 && (
                  <div className="w-full bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700 text-center">
                    {isPediatric
                      ? "You played before! You can play again to update your score."
                      : "You have a previous result saved. You can retake the test to update your score, or go back to the overview."}
                  </div>
                )}

                {isPediatric ? (
                  <button
                    onMouseDown={handleTargetClick}
                    disabled={testState === 'idle'}
                    className="flex items-center justify-center w-48 h-48 rounded-full border-4 transition-all duration-150 focus:outline-none select-none text-6xl shadow-lg"
                    style={{
                      borderColor: testState === 'idle' ? '#cbd5e1' :
                        testState === 'waiting' ? '#f59e0b' : '#4DB8AF',
                      background: testState === 'idle' ? '#f1f5f9' :
                        testState === 'waiting' ? '#fef3c7' :
                        'radial-gradient(circle at 35% 35%, #7dd3c8, #4DB8AF)',
                      transform: testState === 'ready' ? 'scale(1.08)' : 'scale(1)',
                      boxShadow: testState === 'ready' ? '0 0 40px #4DB8AF66' : undefined,
                    }}
                  >
                    {testState === 'idle' && '🫧'}
                    {testState === 'waiting' && '⏳'}
                    {testState === 'ready' && '💥'}
                  </button>
                ) : (
                  <button
                    onMouseDown={handleTargetClick}
                    disabled={testState === 'idle'}
                    className={`w-full aspect-video max-w-sm rounded-xl border-4 transition-colors focus:outline-none select-none
                      ${testState === 'idle' ? 'border-border bg-muted/50 cursor-default' :
                        testState === 'waiting' ? 'border-amber-400 bg-amber-100 cursor-pointer' :
                        'border-primary bg-primary cursor-pointer'}`}
                  >
                    {testState === 'idle' && <span className="text-muted-foreground font-medium">Click Start to begin</span>}
                    {testState === 'waiting' && <span className="text-amber-700 font-medium">Wait for green...</span>}
                    {testState === 'ready' && <span className="text-primary-foreground font-bold text-2xl">CLICK NOW!</span>}
                  </button>
                )}

                {testState === 'idle' && (
                  <Button onClick={startTrial} size="lg" className="w-full max-w-sm">
                    {isPediatric ? `🫧 Pop ${trial + 1}!` : `Start Trial ${trial + 1}`}
                  </Button>
                )}
                {results.length > 0 && testState === 'idle' && (
                  <div className="text-sm text-muted-foreground">
                    {isPediatric ? `Last pop: ${results[results.length - 1]}ms ⚡` : `Previous trial: ${results[results.length - 1]}ms`}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
