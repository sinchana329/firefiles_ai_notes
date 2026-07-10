const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "will", "have",
  "are", "was", "were", "been", "into", "about", "their", "they", "them",
  "our", "your", "can", "all", "each", "more", "also", "than", "then",
]);

export function extractKeywords(text: string, limit = 8): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !STOP_WORDS.has(word));

  const counts = new Map<string, number>();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
}
