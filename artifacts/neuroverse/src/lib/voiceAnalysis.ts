export interface RecordingSnapshot {
  frequencyData: number[];
}

export interface VoiceScores {
  clarityScore: number;
  toneScore: number;
}

export function computeVoiceScores(
  snapshots: RecordingSnapshot[],
  sampleRate: number,
  fftSize: number
): VoiceScores {
  if (snapshots.length === 0) return { clarityScore: 50, toneScore: 50 };

  const numBins = fftSize / 2;
  const binWidth = sampleRate / 2 / numBins;

  // Speech frequency band (300–4000 Hz)
  const speechLow = Math.max(1, Math.floor(300 / binWidth));
  const speechHigh = Math.min(numBins - 1, Math.ceil(4000 / binWidth));

  // Fundamental pitch range for human voice (80–350 Hz)
  const pitchLow = Math.max(1, Math.floor(80 / binWidth));
  const pitchHigh = Math.min(numBins - 1, Math.ceil(350 / binWidth));

  let speechFractionSum = 0;
  const pitchBins: number[] = [];
  let activeFrames = 0;

  // Find the max energy across all frames to normalize the silence threshold
  let globalMaxEnergy = 0;
  for (const { frequencyData } of snapshots) {
    let e = 0;
    for (let i = 1; i < numBins && i < frequencyData.length; i++) {
      e += frequencyData[i] * frequencyData[i];
    }
    if (e > globalMaxEnergy) globalMaxEnergy = e;
  }

  // Use 2% of peak frame energy as the silence gate — adapts to actual recording level
  const silenceThreshold = Math.max(0.001, globalMaxEnergy * 0.02);

  for (const { frequencyData } of snapshots) {
    let totalE = 0;
    let speechE = 0;
    let pitchPeakBin = pitchLow;
    let pitchPeakVal = 0;

    for (let i = 1; i < numBins && i < frequencyData.length; i++) {
      const v = frequencyData[i];
      const e = v * v;
      totalE += e;

      if (i >= speechLow && i <= speechHigh) speechE += e;

      if (i >= pitchLow && i <= pitchHigh && v > pitchPeakVal) {
        pitchPeakVal = v;
        pitchPeakBin = i;
      }
    }

    if (totalE < silenceThreshold) continue;

    activeFrames++;
    speechFractionSum += totalE > 0 ? speechE / totalE : 0;

    // Accept pitch estimate only when there's a clear peak
    if (pitchPeakVal > 0.05) pitchBins.push(pitchPeakBin);
  }

  if (activeFrames === 0) return { clarityScore: 50, toneScore: 50 };

  // --- Clarity score ---
  // Average fraction of energy in the speech band (300–4000 Hz).
  // With numBins=1024 and sr=44100: speech band ≈ 172 of 1024 bins (16.8% of spectrum).
  // Perfectly even noise → ~0.168.  Good speech → 0.40–0.70.
  const avgSpeechFraction = speechFractionSum / activeFrames;
  // Baseline (random noise): speechBandBins / numBins
  const baselineFraction = (speechHigh - speechLow + 1) / numBins;
  // How much above baseline is the speech energy? (1 = no improvement, 3+ = very focused)
  const focus = baselineFraction > 0 ? avgSpeechFraction / baselineFraction : 1;
  // Map focus 1.0→25, 2.5→85, ≥3.5→100
  const clarityScore = Math.round(
    Math.min(100, Math.max(20, ((focus - 1.0) / 2.5) * 80 + 20))
  );

  // --- Tone stability score ---
  let toneScore = 65;
  if (pitchBins.length >= 4) {
    const mean = pitchBins.reduce((a, b) => a + b, 0) / pitchBins.length;
    const variance =
      pitchBins.reduce((a, b) => a + (b - mean) ** 2, 0) / pitchBins.length;
    const stdDev = Math.sqrt(variance);
    // Coefficient of variation relative to mean pitch bin
    const cv = mean > 0 ? stdDev / mean : 1;
    // cv ~0 → very stable (100), cv ~0.15+ → unstable (20)
    toneScore = Math.round(
      Math.min(100, Math.max(20, (1 - Math.min(1, cv / 0.12)) * 80 + 20))
    );
  }

  return { clarityScore, toneScore };
}
