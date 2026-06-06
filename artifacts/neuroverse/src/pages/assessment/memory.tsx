import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveMemoryResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";

const generateSequence = (length: number) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

type TestState = 'intro' | 'showing' | 'recalling' | 'finished';

export default function AssessmentMemory() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [testState, setTestState] = useState<TestState>('intro');
  const [round, setRound] = useState(0);
  const totalRounds = 3;
  const initialLength = 5;

  const [sequence, setSequence] = useState("");
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0);
  const [totalChars, setTotalChars] = useState(0);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  const saveResult = useSaveMemoryResult();
  const inputRef = useRef<HTMLInputElement>(null);

  const startRound = () => {
    const currentLength = initialLength + round;
    const newSeq = generateSequence(currentLength);
    setSequence(newSeq);
    setTestState('showing');
    setUserInput("");

    setTimeout(() => {
      setTestState('recalling');
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 3000);
  };

  const handleRecallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput) return;

    let roundScore = 0;
    const upperInput = userInput.toUpperCase();
    for (let i = 0; i < sequence.length; i++) {
      if (upperInput[i] === sequence[i]) roundScore++;
    }

    setScore(s => s + roundScore);
    setTotalChars(t => t + sequence.length);

    if (round < totalRounds - 1) {
      setRound(r => r + 1);
      setTestState('intro');
    } else {
      setTestState('finished');
    }
  };

  const handleSubmit = () => {
    saveResult.mutate({
      id: assessmentId,
      data: {
        score,
        totalQuestions: totalChars,
        sequenceLength: initialLength + totalRounds - 1
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  const alreadySaved = !!assessment?.memoryResult;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" onClick={() => setLocation(`/assessment/${assessmentId}`)} className="-ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Overview
        </Button>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold font-playfair" style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Memory Recall</h1>
            <p className="text-muted-foreground mt-1">Test your short-term sequence memory.</p>
          </div>
          {alreadySaved && testState === 'intro' && round === 0 && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Previously saved
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Test {Math.min(round + 1, 3)} of 3</CardTitle>
            <CardDescription>
              A sequence of letters and numbers will appear for 3 seconds. Remember them and type them back.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-8">

            {testState === 'intro' && (
              <div className="text-center space-y-6">
                {alreadySaved && round === 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
                    You have a previous result saved. Completing the test again will update your score.
                  </div>
                )}
                <p className="text-lg">Sequence length: <strong className="text-primary">{initialLength + round} characters</strong></p>
                <Button onClick={startRound} size="lg">Show Sequence</Button>
              </div>
            )}

            {testState === 'showing' && (
              <div className="text-center space-y-6">
                <div className="text-6xl font-mono tracking-[0.5em] font-bold text-foreground py-8">
                  {sequence}
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full animate-[shrink_3s_linear_forwards]" style={{ width: '100%' }}></div>
                </div>
              </div>
            )}

            {testState === 'recalling' && (
              <form onSubmit={handleRecallSubmit} className="max-w-xs mx-auto space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">What was the sequence?</label>
                  <Input
                    ref={inputRef}
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    className="text-center text-2xl font-mono tracking-widest uppercase"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={!userInput}>Submit</Button>
              </form>
            )}

            {testState === 'finished' && (
              <div className="text-center space-y-6">
                <h3 className="text-xl font-semibold text-primary">Memory Test Complete</h3>
                <div className="bg-muted p-6 rounded-lg max-w-xs mx-auto">
                  <div className="text-sm text-muted-foreground mb-2">Total Score</div>
                  <div className="text-4xl font-bold font-mono">
                    {score} <span className="text-xl text-muted-foreground">/ {totalChars}</span>
                  </div>
                  <div className="mt-2 text-sm">
                    {Math.round((score / totalChars) * 100)}% Accuracy
                  </div>
                </div>
                <div className="space-y-3">
                  <Button onClick={handleSubmit} disabled={saveResult.isPending} size="lg" className="w-full max-w-xs">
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
            )}

          </CardContent>
        </Card>
      </div>
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </AppLayout>
  );
}
