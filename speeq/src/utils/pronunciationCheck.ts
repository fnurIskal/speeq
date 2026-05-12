export interface PronunciationResult {
  passed: boolean;
  score: number;
  tip: string | null;
}

function removeStressMarks(s: string): string {
  return s
    .replace(/[áàâä]/g, "a")
    .replace(/[éèêë]/g, "e")
    .replace(/[íìîï]/g, "i")
    .replace(/[óòôö]/g, "o")
    .replace(/[úùûü]/g, "u")
    .replace(/[\u0301\u0300\u0302\u0308]/g, "") // combining diacritics
    .replace(/\u0301/g, ""); // acute accent (used in Russian stressed vowel markup)
}

function normalizeRussian(s: string): string {
  // Decompose to separate base chars + combining marks, then strip marks
  const decomposed = s.normalize("NFD");
  const stripped = removeStressMarks(decomposed).normalize("NFC");
  return stripped.toLowerCase().trim();
}

function applyVowelReduction(s: string): string {
  // Unstressed о → а, е → и (simplified phonological rules)
  return s.replace(/о/g, "а").replace(/е/g, "и");
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function checkPronunciation(
  spoken: string,
  expected: string,
  tip: string
): PronunciationResult {
  const normalizeAndReduce = (s: string) => applyVowelReduction(normalizeRussian(s));

  const spokenNorm = normalizeAndReduce(spoken);
  const expectedNorm = normalizeAndReduce(expected);

  const distance = levenshtein(spokenNorm, expectedNorm);
  const maxLen = Math.max(spokenNorm.length, expectedNorm.length, 1);
  const score = Math.max(0, 1 - distance / maxLen);
  const passed = score >= 0.75;

  return {
    passed,
    score,
    tip: passed ? null : tip,
  };
}
