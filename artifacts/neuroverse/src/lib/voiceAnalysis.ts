export interface RecordingSnapshot {
  frequencyData: number[];
}

export interface VoiceScores {
  clarityScore: number;
  toneScore: number;
}

function clamp(v: number, lo = 0, hi = 100) {
  return Math.round(Math.min(hi, Math.max(lo, v)));
}

export function computeVoiceScores(
  snapshots: RecordingSnapshot[],
  sampleRate: number,
  fftSize: number
): VoiceScores {
  if (snapshots.length === 0) return { clarityScore: 50, toneScore: 50 };

  const numBins = fftSize / 2;
  const binWidth = sampleRate / 2 / numBins;

  // Frequency band boundaries (in bins)
  const vowelLow   = Math.max(1, Math.floor(200  / binWidth));
  const vowelHigh  = Math.min(numBins - 1, Math.ceil(800  / binWidth));
  const consLow    = Math.max(1, Math.floor(1500 / binWidth));
  const consHigh   = Math.min(numBins - 1, Math.ceil(4500 / binWidth));
  const pitchLow   = Math.max(1, Math.floor(80   / binWidth));
  const pitchHigh  = Math.min(numBins - 1, Math.ceil(350  / binWidth));

  // Find peak energy to set adaptive silence gate
  let peakEnergy = 0;
  for (const { frequencyData } of snapshots) {
    let e = 0;
    for (let i = 1; i < numBins && i < frequencyData.length; i++)
      e += frequencyData[i] * frequencyData[i];
    if (e > peakEnergy) peakEnergy = e;
  }
  const silenceGate = Math.max(0.001, peakEnergy * 0.03);

  const frameEnergies: number[] = [];
  const pitchBins: number[] = [];
  const consonantRatios: number[] = [];    // consonant energy / vowel energy per frame
  const spectralCentroids: number[] = [];  // weighted mean frequency per frame

  for (const { frequencyData } of snapshots) {
    let totalE = 0, vowelE = 0, consE = 0;
    let centroidNumer = 0;
    let pitchPeak = pitchLow, pitchPeakVal = 0;

    for (let i = 1; i < numBins && i < frequencyData.length; i++) {
      const v = frequencyData[i];
      const e = v * v;
      totalE += e;
      centroidNumer += e * i;
      if (i >= vowelLow  && i <= vowelHigh)  vowelE += e;
      if (i >= consLow   && i <= consHigh)   consE  += e;
      if (i >= pitchLow  && i <= pitchHigh && v > pitchPeakVal) {
        pitchPeakVal = v; pitchPeak = i;
      }
    }

    if (totalE < silenceGate) continue;

    frameEnergies.push(totalE);

    // Consonant-to-vowel ratio — good articulation pushes this up
    if (vowelE > 0) consonantRatios.push(consE / vowelE);

    // Spectral centroid (in bins) — higher = brighter = clearer consonants
    if (totalE > 0) spectralCentroids.push(centroidNumer / totalE);

    if (pitchPeakVal > 0.04) pitchBins.push(pitchPeak);
  }

  if (frameEnergies.length === 0) return { clarityScore: 50, toneScore: 50 };

  // ── Clarity score ───────────────────────────────────────────────────────────
  // Component A: consonant articulation ratio
  // Healthy reading: cons/vowel ≈ 0.35–0.65. Random mumbling: < 0.25.
  const meanCVR = consonantRatios.length
    ? consonantRatios.reduce((a, b) => a + b, 0) / consonantRatios.length
    : 0.25;
  const cvrScore = clamp(((meanCVR - 0.15) / 0.55) * 80 + 15);

  // Component B: spectral centroid stability
  // Consistent centroid → consistent articulation. High variance → sloppy speech.
  let centroidStability = 70;
  if (spectralCentroids.length >= 4) {
    const meanC = spectralCentroids.reduce((a, b) => a + b, 0) / spectralCentroids.length;
    const cvC   = meanC > 0
      ? Math.sqrt(spectralCentroids.reduce((a, b) => a + (b - meanC) ** 2, 0) / spectralCentroids.length) / meanC
      : 1;
    centroidStability = clamp((1 - Math.min(1, cvC / 0.30)) * 80 + 15);
  }

  // Component C: amplitude consistency — unsteady volume implies weakness/tremor
  let amplitudeScore = 70;
  if (frameEnergies.length >= 4) {
    const meanE = frameEnergies.reduce((a, b) => a + b, 0) / frameEnergies.length;
    const cvE   = meanE > 0
      ? Math.sqrt(frameEnergies.reduce((a, b) => a + (b - meanE) ** 2, 0) / frameEnergies.length) / meanE
      : 1;
    // Normal speech has some natural amplitude modulation (cv ~0.3–0.6).
    // Very erratic amplitude (cv > 0.9) → lower score.
    amplitudeScore = clamp((1 - Math.min(1, Math.max(0, cvE - 0.25) / 0.75)) * 75 + 20);
  }

  // Weighted average of the three components (all hard to max simultaneously)
  const clarityScore = clamp(cvrScore * 0.45 + centroidStability * 0.30 + amplitudeScore * 0.25);

  // ── Tone stability score ────────────────────────────────────────────────────
  // Component A: pitch (F0) consistency
  let pitchScore = 65;
  if (pitchBins.length >= 4) {
    const meanP = pitchBins.reduce((a, b) => a + b, 0) / pitchBins.length;
    const cvP   = meanP > 0
      ? Math.sqrt(pitchBins.reduce((a, b) => a + (b - meanP) ** 2, 0) / pitchBins.length) / meanP
      : 1;
    // Good reading: pitch varies naturally (cv ~0.05–0.12); tremor: cv > 0.2.
    // Score peaks around cv = 0.08 (natural modulation, not monotone not shaky).
    const idealCV = 0.08;
    const deviation = Math.abs(cvP - idealCV);
    pitchScore = clamp((1 - Math.min(1, deviation / 0.18)) * 80 + 15);
  }

  // Component B: volume / energy consistency
  let volScore = 65;
  if (frameEnergies.length >= 4) {
    const meanE = frameEnergies.reduce((a, b) => a + b, 0) / frameEnergies.length;
    const cvE   = meanE > 0
      ? Math.sqrt(frameEnergies.reduce((a, b) => a + (b - meanE) ** 2, 0) / frameEnergies.length) / meanE
      : 1;
    // Steady speaking volume: cv ~0.2–0.5. Very erratic (cv > 1): lower tone.
    volScore = clamp((1 - Math.min(1, Math.max(0, cvE - 0.15) / 0.85)) * 75 + 20);
  }

  const toneScore = clamp(pitchScore * 0.60 + volScore * 0.40);

  return { clarityScore, toneScore };
}
