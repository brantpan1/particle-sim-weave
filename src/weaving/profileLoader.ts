
import akan from '@profiles/akan_kente.json'
import chinese from '@profiles/chinese_brocade.json'
import kasuri from '@profiles/japanese_kasuri.json'
import { useWeaving } from './store'

export function loadProfile(name: string) {
  const { setProfile } = useWeaving.getState()
  if (name === 'akan_kente') setProfile(akan)
  else if (name === 'chinese_brocade') setProfile(chinese)
  else if (name === 'japanese_kasuri') setProfile(kasuri)
  else setProfile(akan)
}
