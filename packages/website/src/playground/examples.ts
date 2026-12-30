import aquarium from '../../../../examples/aquarium.layia?raw'
import home from '../../../../examples/home.layia?raw'
import museum from '../../../../examples/museum.layia?raw'
import office from '../../../../examples/office.layia?raw'
import station from '../../../../examples/station.layia?raw'
import type { Language } from './texts'

type Example = { id: string; names: Record<Language, string>; text: string }

export const examples: [Example, ...Example[]] = [
  { id: 'museum', names: { en: 'Museum', ja: '博物館' }, text: museum },
  { id: 'station', names: { en: 'Train station', ja: '駅' }, text: station },
  { id: 'aquarium', names: { en: 'Aquarium', ja: '水族館' }, text: aquarium },
  { id: 'home', names: { en: 'Small home', ja: '小さい家' }, text: home },
  {
    id: 'office',
    names: { en: 'Office with three floors', ja: '3 階建てのオフィス' },
    text: office,
  },
]
