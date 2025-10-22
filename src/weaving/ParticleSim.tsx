import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useEffect } from 'react'
import { useWeaving } from './store'
import { buildFields } from './FlowField'
import { useControls } from 'leva'

const COUNT = 240_000
const SPEED = 0.0025

export default function ParticleSim() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const positions = useMemo(() => new Float32Array(COUNT * 3), [])
  const velocities = useMemo(() => new Float32Array(COUNT * 2), [])

  const { text, profile, setAnchors } = useWeaving()
  const built = useMemo(() => buildFields(text, profile), [text, profile])
  const { field, anchors } = built

  const { jitter, anchorPull } = useControls('Dynamics', {
    jitter: { value: 0.35, min: 0, max: 1 },
    anchorPull: { value: 0.6, min: 0, max: 2 },
  })

  // Persist anchors to global state after render (prevents setState-in-render warning)
  useEffect(() => {
    setAnchors(anchors)
  }, [anchors, setAnchors])

  // Initialize instance transforms and colors
  useEffect(() => {
    const m = mesh.current
    if (!m) return

    const mode = profile?.structure?.mode || 'strips'
    const dummy = new THREE.Object3D()

    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT
      let x = 0,
        y = 0
      if (mode === 'strips') {
        const lanes = 8
        const lane = Math.floor(t * lanes)
        x = (lane / (lanes - 1)) * 2 - 1
        y = Math.random() * 2 - 1
      } else {
        const bands = 8
        const band = Math.floor(t * bands)
        x = Math.random() * 2 - 1
        y = (band / (bands - 1)) * 2 - 1
      }

      positions[i * 3 + 0] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = 0
      velocities[i * 2 + 0] = (Math.random() * 2 - 1) * 0.01
      velocities[i * 2 + 1] = (Math.random() * 2 - 1) * 0.01

      dummy.position.set(x, y, 0)
      dummy.scale.setScalar(0.006)

      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)

      // Per-instance color via setColorAt (read by material vertexColors)
      const huePick = Math.abs(field.angleBias) * 0.5 + Math.random() * 0.5
      const color = new THREE.Color().setHSL(huePick, 0.7, 0.55)
      m.setColorAt(i, color)
    }

    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [profile, field.angleBias, positions, velocities])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((_, dt) => {
    const ab = field.angleBias
    const beat = field.beat
    const pull = anchorPull
    const jit = jitter

    for (let i = 0; i < COUNT; i++) {
      let x = positions[i * 3 + 0]
      let y = positions[i * 3 + 1]

      // Flow direction = sentiment bias + procedural curl-ish noise
      const angle = ab + noise2(x * 1.2, y * 1.1, 0.5) * 1.2
      const vx = Math.cos(angle) * SPEED * (0.5 + beat)
      const vy = Math.sin(angle) * SPEED * (0.5 + beat)

      // Keyword anchor pulls
      let ax = 0,
        ay = 0
      for (const group of Object.values(anchors)) {
        for (const a of group) {
          const dx = a.x - x,
            dy = a.y - y
          const d2 = Math.max(1e-3, dx * dx + dy * dy)
          const f = a.strength / d2
          ax += f * dx
          ay += f * dy
        }
      }

      x = wrap(x + vx + ax * pull * dt + (Math.random() - 0.5) * jit * dt)
      y = wrap(y + vy + ay * pull * dt + (Math.random() - 0.5) * jit * dt)
      positions[i * 3 + 0] = x
      positions[i * 3 + 1] = y

      dummy.position.set(x, y, 0)
      dummy.scale.setScalar(0.015 + beat * 0.01)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
      <circleGeometry args={[0.03, 8]} />
      <meshBasicMaterial color="white" opacity={0.95} transparent />
    </instancedMesh>
  )
}

// Keep particles on the stage with toroidal wrap
function wrap(v: number) {
  if (v > 1) return -1 + (v - 1)
  if (v < -1) return 1 + (v + 1)
  return v
}

// Lightweight value-noise (fast & deterministic)
function noise2(x: number, y: number, scale: number) {
  function hash(n: number) {
    return (Math.sin(n) * 43758.5453123) % 1
  }
  function lerp(a: number, b: number, t: number) {
    return a * (1 - t) + b * t
  }
  x *= scale
  y *= scale
  const xi = Math.floor(x),
    yi = Math.floor(y)
  const xf = x - xi,
    yf = y - yi
  const n00 = hash(xi * 37 + yi * 57)
  const n10 = hash((xi + 1) * 37 + yi * 57)
  const n01 = hash(xi * 37 + (yi + 1) * 57)
  const n11 = hash((xi + 1) * 37 + (yi + 1) * 57)
  const nx0 = lerp(n00, n10, xf)
  const nx1 = lerp(n01, n11, xf)
  return lerp(nx0, nx1, yf) * 2 - 1
}
