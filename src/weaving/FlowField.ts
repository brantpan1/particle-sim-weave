import { analyze } from '@utils/nlp'

export type Field = {
  angleBias: number
  densityScale: number
  beat: number
}

export type BuiltFields = {
  field: Field
  nlp: ReturnType<typeof analyze>
  anchors: Record<string, { x: number; y: number; strength: number }[]>
}

/**
 * Pure builder: computes fields & anchors WITHOUT touching global state.
 * Caller decides whether to store anchors or use locally.
 */
export function buildFields(text: string, profile?: any): BuiltFields {
  const nlp = analyze(text)

  const angleK = profile?.mappings?.['sentiment.polarity->angleBias']?.k ?? 0.6

  const beatRange = profile?.mappings?.['sentiment.magnitude->beat'] ?? {
    tight: [0.6, 1.0],
    loose: [0.2, 0.6],
  }

  const angleBias = angleK * nlp.polarity
  const beat = lerp(beatRange.loose[0], beatRange.tight[1], nlp.magnitude)

  // crude proxy: higher total token count -> higher densityScale (capped)
  const tokenSum = Object.values(nlp.freq).reduce((a, b) => a + b, 0)
  const densityScale = 0.5 + Math.min(1, tokenSum / 50)

  // build simple anchors from keywords (or top tokens as fallback)
  const anchors: Record<string, { x: number; y: number; strength: number }[]> =
    {}
  const keywords = nlp.keywords.length
    ? nlp.keywords
    : Object.keys(nlp.freq).slice(0, 4)

  keywords.forEach((k, i) => {
    anchors[k] = []
    for (let j = 0; j < 4; j++) {
      anchors[k].push({
        x: Math.sin(i * 1.7 + j * 0.9) * 0.7,
        y: Math.cos(i * 1.2 + j * 1.3) * 0.7,
        strength: 0.4 + 0.15 * j,
      })
    }
  })

  const field: Field = { angleBias, densityScale, beat }
  return { field, nlp, anchors }
}

function lerp(a: number, b: number, t: number) {
  return a * (1 - t) + b * t
}
