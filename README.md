
# Text-Driven Flow Field Weaving — Starter

Generative, culture-aware "weaving" driven by text analysis.
Stack: Vite + React + TypeScript + @react-three/fiber + three + zustand + leva.

## Quick start
```bash
pnpm i # or npm/yarn
pnpm dev
```

Open http://localhost:5173

Top-right panel lets you switch cultural profiles.

## Where to edit
- `src/weaving/ParticleSim.tsx` — GPU-friendly instanced particles following a flow field.
- `src/weaving/FlowField.ts` — sentiment→angle, frequency→density, keyword anchors.
- `src/utils/nlp.ts` — tiny placeholder NLP (replace with real NLP or server pipeline).
- `src/profiles/*.json` — cultural semantics profiles.

## Optimization roadmap
- Use **InstancedBufferGeometry** (already) and merge draw calls → O(1).
- Move flow integration to a **compute step on a framebuffer** (GPGPU) with floating-point textures; render from positions texture.
- Add **offscreen canvas** for heavy sims; feed result to main canvas.
- Use **WebGL2** and check for OES_texture_float_linear; fallback gracefully.
- Keep **COUNT** adaptive (observe frame time; scale down if >16ms).
- Avoid re-allocations per frame (all typed arrays persistent).
- Profile with `Stats` and browser performance tools.

## Ethics & Cultural Respect
Profiles are generic abstractions. For specific communities, seek guidance and avoid sacred motifs.
