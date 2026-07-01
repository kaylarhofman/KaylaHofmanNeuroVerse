import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveVoiceResult, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Mic, MicOff, AlertCircle, CheckCircle2, RotateCcw, Loader2 } from "lucide-react";
import { computeVoiceScores, type RecordingSnapshot } from "@/lib/voiceAnalysis";

import { useEdition } from "@/contexts/edition";

const FFT_SIZE = 2048;
const SNAPSHOT_INTERVAL_MS = 80;
const ADULT_PASSAGE = "The quick brown fox jumps over the lazy dog. She sells seashells by the seashore. Peter Piper picked a peck of pickled peppers.";
const PEDIATRIC_PASSAGE = "Once upon a time, a little dragon named Pip loved to collect rainbow-colored stones by the sparkling river. Every morning, Pip would fly over the green hills and count every cloud in the bright blue sky.";

type RecordState = "idle" | "recording" | "analyzing" | "done";

export default function AssessmentVoice() {
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";
  const PASSAGE = isPediatric ? PEDIATRIC_PASSAGE : ADULT_PASSAGE;
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [clarityScore, setClarityScore] = useState([50]);
  const [toneScore, setToneScore] = useState([50]);
  const [selfRating, setSelfRating] = useState(3);
  const [populated, setPopulated] = useState(false);

  const [recordState, setRecordState] = useState<RecordState>("idle");
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const snapshotsRef = useRef<RecordingSnapshot[]>([]);
  const snapshotIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sampleRateRef = useRef<number>(44100);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  useEffect(() => {
    if (assessment?.voiceResult && !populated) {
      setClarityScore([assessment.voiceResult.clarityScore]);
      setToneScore([assessment.voiceResult.toneScore]);
      setPopulated(true);
      setRecordState("done");
    }
  }, [assessment, populated]);

  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, []);

  const saveResult = useSaveVoiceResult();
  const alreadySaved = !!assessment?.voiceResult;

  function cleanupAudio() {
    if (snapshotIntervalRef.current) clearInterval(snapshotIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  }

  async function startRecording() {
    setAnalyzeError(null);
    snapshotsRef.current = [];
    setRecordingSeconds(0);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch {
      setAnalyzeError("Microphone access was denied. Please allow microphone access in your browser and try again.");
      return;
    }

    const audioCtx = new AudioContext();
    audioContextRef.current = audioCtx;
    sampleRateRef.current = audioCtx.sampleRate;

    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = FFT_SIZE;
    analyser.smoothingTimeConstant = 0.6;
    analyserRef.current = analyser;

    const source = audioCtx.createMediaStreamSource(stream);
    source.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    snapshotIntervalRef.current = setInterval(() => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);
      snapshotsRef.current.push({
        frequencyData: Array.from(dataArray).map(v => v / 255),
      });
    }, SNAPSHOT_INTERVAL_MS);

    timerIntervalRef.current = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, 1000);

    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      cleanupAudio();
      runAnalysis();
    };

    recorder.start();
    setRecordState("recording");
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setRecordState("analyzing");
    }
  }

  function runAnalysis() {
    const snapshots = snapshotsRef.current;
    if (snapshots.length < 5) {
      setAnalyzeError("Recording was too short. Please record at least 3 seconds.");
      setRecordState("idle");
      return;
    }

    try {
      const scores = computeVoiceScores(snapshots, sampleRateRef.current, FFT_SIZE);
      setClarityScore([scores.clarityScore]);
      setToneScore([scores.toneScore]);
      setRecordState("done");
    } catch {
      setAnalyzeError("Analysis failed. Please try recording again.");
      setRecordState("idle");
    }
  }

  function resetRecording() {
    cleanupAudio();
    setRecordState("idle");
    setRecordingSeconds(0);
    setAnalyzeError(null);
    setClarityScore([50]);
    setToneScore([50]);
  }

  const handleSubmit = () => {
    saveResult.mutate({
      id: assessmentId,
      data: {
        clarityScore: clarityScore[0],
        toneScore: toneScore[0],
        selfRating,
        passageText: PASSAGE,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAssessmentQueryKey(assessmentId) });
        setLocation(`/assessment/${assessmentId}`);
      }
    });
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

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
              {isPediatric ? "Story Voice Challenge" : "Voice & Speech"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPediatric
                ? "Read the story aloud in your clearest voice — the app will listen and score speech clarity and language rhythm."
                : "Read the passage aloud, then record yourself. AI analysis will score your clarity and tone."}
            </p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        {/* Passage */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "📖 Story Prompt" : "Reading Passage"}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Read this story out loud in your best, clearest voice — then record yourself below!"
                : "Read this text clearly and at a natural pace — then record yourself below."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-6 rounded-lg text-base font-serif leading-relaxed border">
              "{PASSAGE}"
            </div>
          </CardContent>
        </Card>

        {/* Recording */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "🎙️ Record Your Voice" : "Voice Recording"}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Press the button below and read the story out loud. The app will listen and score how clearly you spoke!"
                : "Record yourself reading the passage. The app will automatically analyze your vocal clarity and tone stability."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {recordState === "idle" && (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="w-20 h-20 rounded-full bg-teal/10 flex items-center justify-center">
                  {isPediatric ? <span className="text-4xl">🎤</span> : <Mic className="w-9 h-9 text-teal" />}
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  {isPediatric
                    ? "Tap the button and read the story above out loud. Allow microphone access when asked!"
                    : "Click below to start recording. Allow microphone access when prompted."}
                </p>
                <Button onClick={startRecording} className="gap-2 px-8">
                  <Mic className="w-4 h-4" /> {isPediatric ? "Start Reading!" : "Start Recording"}
                </Button>
              </div>
            )}

            {recordState === "recording" && (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-red-100 animate-ping opacity-60" />
                  <div className="relative w-20 h-20 rounded-full bg-red-500 flex items-center justify-center">
                    {isPediatric ? <span className="text-3xl">📢</span> : <Mic className="w-9 h-9 text-white" />}
                  </div>
                </div>
                <div className="text-2xl font-mono font-semibold text-red-500">
                  {formatTime(recordingSeconds)}
                </div>
                <p className="text-sm text-muted-foreground">
                  {isPediatric ? "Keep reading — you're doing great! 🌟" : "Recording… read the passage clearly."}
                </p>
                <Button variant="destructive" onClick={stopRecording} className="gap-2 px-8">
                  <MicOff className="w-4 h-4" /> {isPediatric ? "Done Reading!" : "Stop Recording"}
                </Button>
              </div>
            )}

            {recordState === "analyzing" && (
              <div className="flex flex-col items-center gap-4 py-6">
                <Loader2 className="w-10 h-10 text-teal animate-spin" />
                <p className="text-sm text-muted-foreground">Analyzing your voice…</p>
              </div>
            )}

            {recordState === "done" && (
              <div className="flex items-center justify-between bg-teal/5 border border-teal/20 rounded-lg px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-teal font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Analysis complete — scores applied below
                </div>
                <Button variant="ghost" size="sm" onClick={resetRecording} className="gap-1.5 text-muted-foreground hover:text-foreground">
                  <RotateCcw className="w-3.5 h-3.5" /> Re-record
                </Button>
              </div>
            )}

            {analyzeError && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {analyzeError}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scores */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "🏆 Your Speech Score" : "Analysis Results"}</CardTitle>
            <CardDescription>
              {recordState === "done"
                ? "Scores auto-populated from your recording."
                : "Scores will appear here after you record yourself."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Vocal Clarity</Label>
                <span className="text-sm font-semibold text-foreground">{clarityScore[0]} / 100</span>
              </div>
              <Slider value={clarityScore} max={100} step={1} disabled className="opacity-100" />
              <p className="text-xs text-muted-foreground">0 = Very slurred or muffled, 100 = Perfectly clear</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Tone Stability</Label>
                <span className="text-sm font-semibold text-foreground">{toneScore[0]} / 100</span>
              </div>
              <Slider value={toneScore} max={100} step={1} disabled className="opacity-100" />
              <p className="text-xs text-muted-foreground">0 = Very shaky or weak, 100 = Strong and stable</p>
            </div>

            <div className="space-y-4">
              <Label>{isPediatric ? "How clearly did you read today? ⭐" : "Overall Self-Rating (Stars)"}</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelfRating(star)}
                    className={`p-2 rounded-md border text-lg ${selfRating >= star ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"}`}
                  >
                    {isPediatric ? "⭐" : "★"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleSubmit}
                disabled={saveResult.isPending || recordState === "recording" || recordState === "analyzing"}
                className="w-full"
              >
                {saveResult.isPending ? "Saving…" : alreadySaved ? "Update & Continue" : "Save & Continue"}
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
