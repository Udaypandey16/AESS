// Very small client-side spellchecker using a common-words list
// Provides isCorrect(word) and getSuggestions(word)

const COMMON_WORDS = [
  "the","be","to","of","and","a","in","that","have","I","it",
  "for","not","on","with","he","as","you","do","at","this","but",
  "his","by","from","they","we","say","her","she","or","an","will",
  "my","one","all","would","there","their","what","so","up","out","if",
  "about","who","get","which","go","me","when","make","can","like","time",
  "no","just","him","know","take","people","into","year","your","good","some",
  "could","them","see","other","than","then","now","look","only","come","its",
  "over","think","also","back","after","use","two","how","our","work","first",
  "well","way","even","new","want","because","any","these","give","day","most",
  "us","is","are","was","were","been","being","have","has","had","am",
  "student","essay","writing","system","score","grammar","spelling","suggest","suggestion",
  "example","analysis","sentence","paragraph","structure","vocabulary","readability","tone",
  "good","better","best","bad","worse","worst","important","significant","however","therefore",
  "thus","consequently","moreover","however","also","but","and","or","because","since",
];

function levenshtein(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) matrix[i][j] = matrix[i - 1][j - 1];
      else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

function normalize(word) {
  return word.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "").toLowerCase();
}

export function isCorrect(word) {
  if (!word) return true;
  const w = normalize(word);
  if (!w) return true;
  return COMMON_WORDS.includes(w);
}

export function getSuggestions(word, max = 5) {
  const w = normalize(word);
  if (!w) return [];
  // compute small candidate list by length similarity first
  const candidates = COMMON_WORDS.filter(c => Math.abs(c.length - w.length) <= 2);
  const scored = candidates.map(c => ({ c, d: levenshtein(w, c) }));
  scored.sort((a, b) => a.d - b.d || a.c.localeCompare(b.c));
  return scored.slice(0, max).map(s => s.c);
}

export function checkText(text) {
  const words = text.split(/\s+/).map(w => ({ raw: w, w: normalize(w) })).filter(x => x.w);
  const results = [];
  const seen = new Set();
  for (const { raw, w } of words) {
    if (seen.has(w)) continue;
    seen.add(w);
    if (!COMMON_WORDS.includes(w)) {
      results.push({ word: raw, normalized: w, suggestions: getSuggestions(w, 3) });
    }
  }
  return results;
}

export default {
  isCorrect,
  getSuggestions,
  checkText,
};
