
import { create } from 'zustand'

type Anchor = { x: number, y: number, strength: number }
type Profile = any

interface WeavingState {
  profileName: string
  profile?: Profile
  text: string
  anchors: Record<string, Anchor[]>
  setProfileName: (n: string) => void
  setProfile: (p: Profile) => void
  setText: (t: string) => void
  setAnchors: (a: Record<string, Anchor[]>) => void
}

export const useWeaving = create<WeavingState>((set) => ({
  profileName: 'akan_kente',
  text: 'Moon reunion osmanthus rabbit, joy, joy, joy, family, poetry of the night.',
  anchors: {},
  setProfileName: (profileName) => set({ profileName }),
  setProfile: (profile) => set({ profile }),
  setText: (text) => set({ text }),
  setAnchors: (anchors) => set({ anchors })
}))
