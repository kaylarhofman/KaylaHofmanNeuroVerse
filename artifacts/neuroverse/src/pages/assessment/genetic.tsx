import { AppLayout } from "@/components/layout/AppLayout";
import { useSaveGeneticFactors, getGetAssessmentQueryKey, useGetAssessment } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { useEdition } from "@/contexts/edition";

const RELATIVES = [
  "Mother", "Father", "Sister", "Brother",
  "Maternal Grandmother", "Maternal Grandfather",
  "Paternal Grandmother", "Paternal Grandfather",
  "Aunt / Uncle", "Other relative",
];

interface DiseaseEntry {
  relatives: string[];
  ageOfOnset: string;
}

interface GeneticFormState {
  als: DiseaseEntry;
  parkinsons: DiseaseEntry;
  alzheimers: DiseaseEntry;
  ms: DiseaseEntry;
  huntingtons: DiseaseEntry;
  epilepsy: DiseaseEntry;
  cerebralPalsy: DiseaseEntry;
  developmentalDelay: DiseaseEntry;
  adhd: DiseaseEntry;
  dmd: DiseaseEntry;
  autism: DiseaseEntry;
  headInjury: boolean;
  headInjuryDetails: string;
  hadGeneticTesting: boolean | null;
  geneticTestingResults: string;
  otherConditions: string;
}

const emptyDisease = (): DiseaseEntry => ({ relatives: [], ageOfOnset: "" });

const defaultForm = (): GeneticFormState => ({
  als: emptyDisease(),
  parkinsons: emptyDisease(),
  alzheimers: emptyDisease(),
  ms: emptyDisease(),
  huntingtons: emptyDisease(),
  epilepsy: emptyDisease(),
  cerebralPalsy: emptyDisease(),
  developmentalDelay: emptyDisease(),
  adhd: emptyDisease(),
  dmd: emptyDisease(),
  autism: emptyDisease(),
  headInjury: false,
  headInjuryDetails: "",
  hadGeneticTesting: null,
  geneticTestingResults: "",
  otherConditions: "",
});

function serializeForm(form: GeneticFormState): string {
  return JSON.stringify(form);
}

function deserializeForm(raw: string | null | undefined): GeneticFormState {
  if (!raw) return defaultForm();
  try {
    return { ...defaultForm(), ...JSON.parse(raw) };
  } catch {
    return defaultForm();
  }
}

// ── Relative selector for a single disease ──────────────────────────────────

interface DiseaseSectionProps {
  title: string;
  subtitle?: string;
  entry: DiseaseEntry;
  onChange: (entry: DiseaseEntry) => void;
}

function DiseaseSection({ title, subtitle, entry, onChange }: DiseaseSectionProps) {
  const [expanded, setExpanded] = useState(entry.relatives.length > 0);

  const hasAffected = entry.relatives.length > 0;

  function toggleRelative(rel: string) {
    const next = entry.relatives.includes(rel)
      ? entry.relatives.filter(r => r !== rel)
      : [...entry.relatives, rel];
    onChange({ ...entry, relatives: next });
    if (next.length > 0) setExpanded(true);
  }

  function markNone() {
    onChange({ ...entry, relatives: [], ageOfOnset: "" });
    setExpanded(false);
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      {/* Header row */}
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-5 py-4 bg-background hover:bg-muted/40 transition-colors text-left"
      >
        <div>
          <p className="font-semibold text-sm">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {hasAffected && (
            <span className="text-xs font-medium text-teal bg-teal/10 px-2.5 py-1 rounded-full">
              {entry.relatives.length} affected
            </span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      {/* Expanded body */}
      {expanded && (
        <div className="px-5 pb-5 pt-3 space-y-5 border-t border-border bg-muted/20">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-3 block">
              Which family members are affected? (select all that apply)
            </Label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={markNone}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  !hasAffected
                    ? "bg-muted border-border text-muted-foreground font-medium"
                    : "bg-background border-border text-muted-foreground hover:border-border/80"
                }`}
              >
                None
              </button>
              {RELATIVES.map(rel => (
                <button
                  key={rel}
                  type="button"
                  onClick={() => toggleRelative(rel)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                    entry.relatives.includes(rel)
                      ? "bg-teal text-white border-teal font-medium shadow-sm"
                      : "bg-background border-border text-muted-foreground hover:border-teal/50 hover:text-foreground"
                  }`}
                >
                  {rel}
                </button>
              ))}
            </div>
          </div>

          {hasAffected && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Approximate age of onset (optional)
              </Label>
              <input
                type="text"
                placeholder="e.g. late 60s, age 72, unknown…"
                value={entry.ageOfOnset}
                onChange={e => onChange({ ...entry, ageOfOnset: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────

export default function AssessmentGenetic() {
  const { edition } = useEdition();
  const isPediatric = edition === "pediatrics";
  const { id } = useParams();
  const assessmentId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<GeneticFormState>(defaultForm());
  const [populated, setPopulated] = useState(false);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: { enabled: !!assessmentId, queryKey: getGetAssessmentQueryKey(assessmentId) }
  });

  useEffect(() => {
    if (assessment?.geneticFactors && !populated) {
      const g = assessment.geneticFactors;
      // Try to load rich form from familyHistoryOther (new format)
      const richForm = deserializeForm(g.familyHistoryOther ?? null);
      // Merge legacy boolean fields for assessments saved before this update
      if (richForm.als.relatives.length === 0 && g.familyHistoryAls) {
        richForm.als = { relatives: ["Unknown relative"], ageOfOnset: "" };
      }
      if (richForm.parkinsons.relatives.length === 0 && g.familyHistoryParkinsons) {
        richForm.parkinsons = { relatives: ["Unknown relative"], ageOfOnset: "" };
      }
      if (richForm.alzheimers.relatives.length === 0 && g.familyHistoryAlzheimers) {
        richForm.alzheimers = { relatives: ["Unknown relative"], ageOfOnset: "" };
      }
      if (richForm.ms.relatives.length === 0 && g.familyHistoryMs) {
        richForm.ms = { relatives: ["Unknown relative"], ageOfOnset: "" };
      }
      richForm.headInjury = g.headInjuryHistory;
      if (g.knownGeneticMarkers) richForm.geneticTestingResults = g.knownGeneticMarkers;
      setForm(richForm);
      setPopulated(true);
    }
  }, [assessment, populated]);

  const setDisease = (key: keyof Pick<GeneticFormState, "als" | "parkinsons" | "alzheimers" | "ms" | "huntingtons" | "epilepsy" | "cerebralPalsy" | "developmentalDelay" | "adhd" | "dmd" | "autism">) =>
    (entry: DiseaseEntry) => setForm(f => ({ ...f, [key]: entry }));

  const saveResult = useSaveGeneticFactors();

  const handleSubmit = () => {
    saveResult.mutate(
      {
        id: assessmentId,
        data: {
          familyHistoryAls: form.als.relatives.length > 0,
          familyHistoryParkinsons: form.parkinsons.relatives.length > 0,
          familyHistoryAlzheimers: form.alzheimers.relatives.length > 0,
          familyHistoryMs: form.ms.relatives.length > 0,
          headInjuryHistory: form.headInjury,
          // Serialize full rich form into familyHistoryOther for retrieval
          familyHistoryOther: serializeForm(form),
          knownGeneticMarkers: form.geneticTestingResults || undefined,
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

  const DISEASES: { key: keyof Pick<GeneticFormState, "als" | "parkinsons" | "alzheimers" | "ms" | "huntingtons" | "epilepsy" | "cerebralPalsy" | "developmentalDelay" | "adhd" | "dmd" | "autism">; title: string; subtitle?: string; group?: string }[] = [
    { key: "als",                title: "ALS (Amyotrophic Lateral Sclerosis)", subtitle: "Also known as Lou Gehrig's disease",           group: "adult" },
    { key: "parkinsons",         title: "Parkinson's Disease",                                                                            group: "adult" },
    { key: "alzheimers",         title: "Alzheimer's Disease",                                                                            group: "adult" },
    { key: "ms",                 title: "Multiple Sclerosis (MS)",                                                                         group: "adult" },
    { key: "huntingtons",        title: "Huntington's Disease",                                                                            group: "adult" },
    { key: "epilepsy",           title: "Epilepsy or Seizure Disorder",                                                                    group: "shared" },
    { key: "cerebralPalsy",      title: "Cerebral Palsy",                    subtitle: "Including spastic, dyskinetic, and ataxic types", group: "pediatric" },
    { key: "developmentalDelay", title: "Developmental Delay",               subtitle: "Motor, language, cognitive, or social delay",     group: "pediatric" },
    { key: "adhd",               title: "ADHD / Attention Deficit Disorder", subtitle: "Including inattentive and hyperactive types",      group: "pediatric" },
    { key: "dmd",                title: "Duchenne Muscular Dystrophy (DMD)",  subtitle: "X-linked recessive muscular disorder",            group: "pediatric" },
    { key: "autism",             title: "Autism Spectrum Disorder (ASD)",     subtitle: "Including Asperger syndrome",                     group: "pediatric" },
  ];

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
              {isPediatric ? "Parent Health History" : "Genetic Risk Factors"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPediatric
                ? "This section is for a parent or guardian to complete. Select any neurological conditions present in the child's family."
                : "This information is confidential and only used to generate your neurological risk report."}
            </p>
          </div>
          {alreadySaved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        {/* Family history per disease */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "Family History by Condition" : "Family History by Condition"}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "For each condition, expand and select which family members have been diagnosed. This helps calibrate your child's neurological risk profile."
                : "For each condition, tap to expand and select which family members have been diagnosed. Include parents, siblings, and grandparents."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isPediatric ? (
              <>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">Pediatric Neurological Conditions</p>
                  {DISEASES.filter(d => d.group === "pediatric").map(({ key, title, subtitle }) => (
                    <DiseaseSection key={key} title={title} subtitle={subtitle} entry={form[key] as DiseaseEntry} onChange={setDisease(key)} />
                  ))}
                </div>
                <div className="space-y-3 pt-2 border-t border-border">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1 pt-2">Adult Neurological Conditions</p>
                  {DISEASES.filter(d => d.group === "adult" || d.group === "shared").map(({ key, title, subtitle }) => (
                    <DiseaseSection key={key} title={title} subtitle={subtitle} entry={form[key] as DiseaseEntry} onChange={setDisease(key)} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">Adult Neurological Conditions</p>
                  {DISEASES.filter(d => d.group === "adult" || d.group === "shared").map(({ key, title, subtitle }) => (
                    <DiseaseSection key={key} title={title} subtitle={subtitle} entry={form[key] as DiseaseEntry} onChange={setDisease(key)} />
                  ))}
                </div>
                <div className="space-y-3 pt-2 border-t border-border">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1 pt-2">Pediatric Neurological Conditions</p>
                  {DISEASES.filter(d => d.group === "pediatric").map(({ key, title, subtitle }) => (
                    <DiseaseSection key={key} title={title} subtitle={subtitle} entry={form[key] as DiseaseEntry} onChange={setDisease(key)} />
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Head injury */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "Child's Head Injury History" : "Personal Head Injury History"}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Has the child experienced significant head trauma? (TBI, concussion, serious fall, etc.)"
                : "Significant head trauma in your own medical history (TBI, concussion, etc.)"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button
                type="button"
                variant={form.headInjury ? "default" : "outline"}
                onClick={() => setForm(f => ({ ...f, headInjury: true }))}
                className="flex-1"
              >
                Yes
              </Button>
              <Button
                type="button"
                variant={!form.headInjury ? "default" : "outline"}
                onClick={() => setForm(f => ({ ...f, headInjury: false, headInjuryDetails: "" }))}
                className="flex-1"
              >
                No
              </Button>
            </div>
            {form.headInjury && (
              <div className="space-y-1.5">
                <Label className="text-sm">Details (optional)</Label>
                <Textarea
                  placeholder="e.g. concussion in 2018, TBI from car accident, multiple sports concussions…"
                  value={form.headInjuryDetails}
                  onChange={e => setForm(f => ({ ...f, headInjuryDetails: e.target.value }))}
                  rows={2}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Genetic testing */}
        <Card>
          <CardHeader>
            <CardTitle>{isPediatric ? "Genetic Testing" : "Genetic Testing"}</CardTitle>
            <CardDescription>
              {isPediatric
                ? "Has the child undergone any genetic or chromosomal testing? (e.g. karyotyping, gene panel, chromosomal microarray)"
                : "Have you personally undergone any genetic or genomic testing?"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button
                type="button"
                variant={form.hadGeneticTesting === true ? "default" : "outline"}
                onClick={() => setForm(f => ({ ...f, hadGeneticTesting: true }))}
                className="flex-1"
              >
                Yes
              </Button>
              <Button
                type="button"
                variant={form.hadGeneticTesting === false ? "default" : "outline"}
                onClick={() => setForm(f => ({ ...f, hadGeneticTesting: false, geneticTestingResults: "" }))}
                className="flex-1"
              >
                No
              </Button>
              <Button
                type="button"
                variant={form.hadGeneticTesting === null ? "default" : "outline"}
                onClick={() => setForm(f => ({ ...f, hadGeneticTesting: null, geneticTestingResults: "" }))}
                className="flex-1"
              >
                Not sure
              </Button>
            </div>
            {form.hadGeneticTesting === true && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">What did the results show?</Label>
                <Textarea
                  placeholder="e.g. APOE ε4 carrier, SOD1 mutation, LRRK2 variant, 23andMe neurological findings, no significant variants found…"
                  value={form.geneticTestingResults}
                  onChange={e => setForm(f => ({ ...f, geneticTestingResults: e.target.value }))}
                  rows={3}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Other conditions */}
        <Card>
          <CardHeader>
            <CardTitle>Other Details (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Other neurological conditions in the family</Label>
              <Textarea
                placeholder="Any other conditions not listed above (e.g. Lewy body dementia, ataxia, neuropathy)…"
                value={form.otherConditions}
                onChange={e => setForm(f => ({ ...f, otherConditions: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="space-y-3 pt-2">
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
