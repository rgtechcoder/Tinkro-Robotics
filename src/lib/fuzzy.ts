// Small typo-tolerant matching helpers (optimal string alignment distance).

export function normalizeText(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Edit distance with early exit once it is certain to exceed `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const al = a.length;
  const bl = b.length;
  let prev2: number[] = [];
  let prev: number[] = Array.from({ length: bl + 1 }, (_, j) => j);
  for (let i = 1; i <= al; i++) {
    const cur: number[] = [i];
    let rowMin = i;
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prev2[j - 2] + 1);
      }
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[bl];
}

/** Allowed typos for a token: none for very short words. */
export function allowedTypos(token: string): number {
  if (token.length <= 3) return 0;
  if (token.length <= 6) return 1;
  return 2;
}

/** True when `token` is close to `word` (or to a same-length prefix of it). */
export function fuzzyWordMatch(token: string, word: string): boolean {
  if (!token || !word) return false;
  if (word.includes(token)) return true;
  const max = allowedTypos(token);
  if (max === 0) return false;
  if (editDistance(token, word, max) <= max) return true;
  if (word.length > token.length) {
    return editDistance(token, word.slice(0, token.length), max) <= max;
  }
  return false;
}

/** Every query token must fuzzy-match at least one word of the text. */
export function fuzzyMatchesText(tokens: string[], words: string[]): boolean {
  return tokens.every((token) => words.some((w) => fuzzyWordMatch(token, w)));
}

/** Build "did you mean" text by replacing misspelled tokens with the closest vocabulary word. */
export function suggestCorrection(term: string, vocabulary: Iterable<string>): string | null {
  const tokens = normalizeText(term).split(" ").filter(Boolean);
  if (tokens.length === 0) return null;
  const vocab = Array.from(new Set(vocabulary)).filter((w) => w.length > 2);
  let changed = false;
  const fixed = tokens.map((token) => {
    if (vocab.some((w) => w.startsWith(token))) return token;
    const max = allowedTypos(token);
    if (max === 0) return token;
    let best = token;
    let bestDist = max + 1;
    for (const word of vocab) {
      const d = editDistance(token, word, max);
      if (d < bestDist) {
        bestDist = d;
        best = word;
        if (d === 1) break;
      }
    }
    if (best !== token) changed = true;
    return best;
  });
  return changed ? fixed.join(" ") : null;
}
