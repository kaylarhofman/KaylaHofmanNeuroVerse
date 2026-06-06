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

  const speechLow = Math.floor(300 / binWidth);
  const speechHigh = Math.min(numBins - 1, Math.ceil(4000 / binWidth));
  const pitchLow = Math.floor(85 / binWidth);
  const pitchHigh = Math.min(numBins - 1, Math.ceil(350 / binWidth));

  let speechFractionSum = 0;
  const pitchBins: number[] = [];
  let activeFrames = 0;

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

    if (totalE < 0.04 * numBins) continue;

    activeFrames++;
    speechFractionSum += totalE > 0 ? speechE / totalE : 0;
    if (pitchPeakVal > 0.08) pitchBins.push(pitchPeakBin);
  }

  if (activeFrames === 0) return { clarityScore: 50, toneScore: 50 };

  const avgSpeechFraction = speechFractionSum / activeFrames;
  const clarityScore = Math.round(
    Math.min(100, Math.max(15, ((avgSpeechFraction - 0.3) / 0.4) * 85 + 15))
  );

  let toneScore = 60;
  if (pitchBins.length >= 4) {
    const mean = pitchBins.reduce((a, b) => a + b, 0) / pitchBins.length;
    const variance =
      pitchBins.reduce((a, b) => a + (b - mean) ** 2, 0) / pitchBins.length;
    const stdDev = Math.sqrt(variance);
    const normalizedStd = stdDev / 6;
    toneScore = Math.round(
      Math.min(100, Math.max(15, (1 - Math.min(1, normalizedStd)) * 85 + 15))
    );
  }

  return { clarityScore, toneScore };
}
