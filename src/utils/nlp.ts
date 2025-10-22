
/**
 * Lightweight NLP placeholder (deterministic):
 * - sentiment polarity from tiny lexicon
 * - frequency map (tf)
 * - keyword anchors (basic)
 * Replace with real NLP (e.g., VADER, wink-sentiment, or server-side pipeline) later.
 */
const LEXICON: Record<string, number> = {
  joy: 1, happy: 1, reunion: 1, family: 0.8, moon: 0.5, osmanthus: 0.3, rabbit: 0.2,
  sorrow: -1, sad: -0.8, grief: -1, loss: -0.9, lonely: -0.7, fear: -0.6
}

export type NLPOut = {
  polarity: number // [-1,1]
  magnitude: number // [0,1]
  freq: Record<string, number>
  keywords: string[]
}

export function analyze(text: string): NLPOut {
  const tokens = text.toLowerCase().match(/[a-zÀ-ɏ一-鿿]+/g) || []
  const freq: Record<string, number> = {}
  let score = 0
  tokens.forEach(t => {
    freq[t] = (freq[t] || 0) + 1
    if (LEXICON[t] !== undefined) score += LEXICON[t]
  })
  const magnitude = Math.min(1, Math.abs(score) / Math.max(1, tokens.length / 8))
  const polarity = Math.max(-1, Math.min(1, score))
  const keywords = Object.keys(freq).filter(k => freq[k] >= 2).slice(0, 8)
  return { polarity, magnitude, freq, keywords }
}
