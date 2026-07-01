import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveMemoryResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { useEdition } from "@/contexts/edition";

const EMOJI_POOL = ["🌟", "🐶", "🍎", "🚀", "🌈", "🎈", "🦋", "🐸", "🍕", "🎵", "⚡", "🌺", "🐱", "🎮", "🌙", "🦄"];

const generateSequence = (length: number) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const generateEmojiSequence = (length: number): string[] => {
  const seq: string[] = [];
  for (let i = 0; i < length; i++) {
    seq.push(EMOJI_POOL[Math.floor(Math.random() * EMOJI_POOL.length)]);
  }
  return seq;
};

type TestState = 'intro' | 'showing' | 'recalling' | 'finished';

export default function AssessmentMemory() {
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [testState, setTestState] = useState<TestState>('intro');
  const [round, setRound] = useState(0);
  const totalRounds = 3;
  const initialLength = isPediatric ? 4 : 5;

  const [sequence, setSequence] = useState("");
  const [emojiSequence, setEmojiSequence] = useState<string[]>([]);
  const [emojiUserInput, setEmojiUserInput] = useState<string[]>([]);
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0);
  const [totalChars, setTotalChars] = useState(0);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  const saveResult = useSaveMemoryResult();
  const inputRef = useRef<HTMLInputElement>(null);

  const currentLength = initialLength + round;

  const startRound = () => {
    if (isPediatric) {
      const newSeq = generateEmojiSequence(currentLength);
      setEmojiSequence(newSeq);
      setEmojiUserInput([]);
      setTestState('showing');
      setTimeout(() => setTestState('recalling'), 3500);
    } else {
      const newSeq = generateSequence(currentLength);
      setSequence(newSeq);
      setTestState('showing');
      setUserInput("");
      setTimeout(() => {
        setTestState('recalling');
        setTimeout(() => inputRef.current?.focus(), 100);
      }, 3000);
    }
  };

  const handleEmojiTap = (emoji: string) => {
    if (emojiUserInput.length >= currentLength) return;
    setEmojiUserInput(prev => [...prev, emoji]);
  };

  const handleEmojiUndo = () => {
    setEmojiUserInput(prev => prev.slice(0, -1));
  };

  const handleEmojiSubmit = () => {
    let roundScore = 0;
    for (let i = 0; i < emojiSequence.length; i++) {
      if (emojiUserInput[i] === emojiSequence[i]) roundScore++;
    }
    setScore(s => s + roundScore);
    setTotalChars(t => t + emojiSequence.length);
    if (round < totalRounds - 1) {
      setRound(r => r + 1);
      setTestState('intro');
    } else {
      setTestState('finished');
    }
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
      data: { score, totalQuestions: totalChars, sequenceLength: initialLength + totalRounds - 1 }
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
            <h1 className="text-3xl font-bold font-playfair" style={{ background: "linear-gradient(to right, #4DB8AF, #E8A0B4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {isPediatric ? "Memory Quest Game" : "Memory Recall"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPediatric
                ? "Watch the emoji symbols appear — then tap them back in the same order! 🧠"
                : "Test your short-term sequence memory."}
            </p>
          </div>
          {alreadySaved && testState === 'intro' && round === 0 && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Previously saved
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? `🎮 Quest ${Math.min(round + 1, 3)} of 3` : `Test ${Math.min(round + 1, 3)} of 3`}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Watch the symbols carefully — you'll need to tap them back in the same order!"
                : "A sequence of letters and numbers will appear for 3 seconds. Remember them and type them back."}
            </CardDescription>
          </CardHeader>
          <CardContent className="py-8">

            {testState === 'intro' && (
              <div className="text-center space-y-6">
                {alreadySaved && round === 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
                    {isPediatric
                      ? "You played before! Play again to update your score. 🌟"
                      : "You have a previous result saved. Completing the test again will update your score."}
                  </div>
                )}
                <p className="text-lg">
                  {isPediatric
                    ? <>Remember <strong className="text-primary">{currentLength} symbols</strong> in order! 🎯</>
                    : <>Sequence length: <strong className="text-primary">{currentLength} characters</strong></>}
                </p>
                <Button onClick={startRound} size="lg">
                  {isPediatric ? "🚀 Show the Symbols!" : "Show Sequence"}
                </Button>
              </div>
            )}

            {testState === 'showing' && (
              <div className="text-center space-y-6">
                {isPediatric ? (
                  <div className="flex justify-center flex-wrap gap-3 py-6">
                    {emojiSequence.map((emoji, i) => (
                      <div key={i} className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-md border-2"
                        style={{ background: `hsl(${(i * 53) % 360}, 80%, 92%)`, borderColor: `hsl(${(i * 53) % 360}, 60%, 75%)` }}>
                        {emoji}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-6xl font-mono tracking-[0.5em] font-bold text-foreground py-8">
                    {sequence}
                  </div>
                )}
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full" style={{ width: '100%', animation: `shrink ${isPediatric ? 3.5 : 3}s linear forwards` }}></div>
                </div>
                <p className="text-sm text-muted-foreground">{isPediatric ? "Memorise them! ⏳" : "Memorise this sequence…"}</p>
              </div>
            )}

            {testState === 'recalling' && (
              isPediatric ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-center">Your answer so far:</p>
                    <div className="flex justify-center flex-wrap gap-2 min-h-[4rem]">
                      {emojiUserInput.length === 0
                        ? <span className="text-muted-foreground text-sm self-center">Tap the symbols below in order…</span>
                        : emojiUserInput.map((emoji, i) => (
                          <div key={i} className="w-12 h-12 rounded-xl flex items-center justify-center text-3xl border-2 border-primary/30 bg-primary/5">{emoji}</div>
                        ))}
                    </div>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={handleEmojiUndo} disabled={emojiUserInput.length === 0}>Undo last</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground text-center uppercase tracking-wide">Tap the symbols in the order you saw them</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      {EMOJI_POOL.map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleEmojiTap(emoji)}
                          disabled={emojiUserInput.length >= currentLength}
                          className="w-14 h-14 rounded-2xl text-3xl border-2 border-border bg-background hover:bg-muted hover:scale-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={handleEmojiSubmit}
                    className="w-full"
                    disabled={emojiUserInput.length < currentLength}
                  >
                    {emojiUserInput.length < currentLength
                      ? `Pick ${currentLength - emojiUserInput.length} more…`
                      : "Submit Answer! ✅"}
                  </Button>
                </div>
              ) : (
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
              )
            )}

            {testState === 'finished' && (
              <div className="text-center space-y-6">
                <h3 className="text-xl font-semibold text-primary">
                  {isPediatric ? "🏆 Quest Complete!" : "Memory Test Complete"}
                </h3>
                <div className="bg-muted p-6 rounded-lg max-w-xs mx-auto">
                  <div className="text-sm text-muted-foreground mb-2">{isPediatric ? "Symbols remembered" : "Total Score"}</div>
                  <div className="text-4xl font-bold font-mono">
                    {score} <span className="text-xl text-muted-foreground">/ {totalChars}</span>
                  </div>
                  <div className="mt-2 text-sm">
                    {Math.round((score / totalChars) * 100)}% {isPediatric ? "correct 🌟" : "Accuracy"}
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
