import aquarium from '../../../../docs/examples/aquarium.layia?raw'
import home from '../../examples/home.layia?raw'
import office from '../../examples/office.layia?raw'
import type { Language } from './texts'

type Example = { id: string; names: Record<Language, string>; text: string }

export const examples: [Example, ...Example[]] = [
  { id: 'aquarium', names: { en: 'Aquarium', ja: '水族館' }, text: aquarium },
  { id: 'home', names: { en: 'Small home', ja: '小さい家' }, text: home },
  { id: 'office', names: { en: 'Office with many rooms', ja: '部屋の多いオフィス' }, text: office },
]
