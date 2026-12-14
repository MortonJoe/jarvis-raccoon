import type { HatChoice } from '../types'

import { COLOR_NAMES, HATS } from './hats'

export const WIDTH = 32
/** Rows kept free above him for a hat. */
const HEADROOM = 8
const BODY_HEIGHT = 20
export const HEIGHT = HEADROOM + BODY_HEIGHT

export const COLORS: Record<string, string> = {
  k: '#2b2021', b: '#4a3837', d: '#63504b', m: '#85706a', l: '#c4aca0', c: '#f0e2d8',
  p: '#a97f78', n: '#130d0e', e: '#7a4e36', w: '#ffffff', r: '#c23b50', R: '#8d2136',
  g: '#6f9a4a', y: '#f2c14e', o: '#c9803a', s: '#9fb0ba',
}

const HEAD = [
  '..dd........dd..',
  '.dppd.mmmm.dppd.',
  '.dpdmmmddmmmdpd.',
  '.ddmmmmddmmmmdd.',
  '.dmmlllddlllmmd.',
  'mmlllccddcclllmm',
  'mlkkkkkcdkkkkklm',
  'lkkkwekkckkwekkl',
  'lkkkeekkckkeekkl',
  'mlkkkkccccckkklm',
  '.mlkkccnnnccklm.',
  '..mlccccnccclm..',
  '....mlcccclm....',
]

const BODY = [
  '..bb',
  '.bbbb',
  '.llll',
  '.mmmm',
  '.bbbb',
  '.bbbbb',
  '.llllll..dddddd',
  '..mmmmmddmmmmmmmmmmm',
  '..bbbbbdmmmmmmmmmmmmmmm',
  '...bbbddmmmmmmmmmmmmrrRrr',
  '....ddddmmmmmmmmmmmmrlllr',
  '.....dddddmmmmmmmmmmmlll',
  '......dddddddddddddddddd',
]

/** Upright on his haunches, front paws together, tail curled beside him. */
const SITTING = [
  '..bb',
  '.bbbb',
  '.llll........ddd',
  '.mmmm.......dmmmm',
  '.bbbbb.....dmmmmmm',
  '.lllll....dmmmmmmrrRrrmd',
  '..mmmmm..dmmmmmmmlllllmd',
  '..bbbbbbdmmmmdmmmlllllmd',
  '...lllldmmmmmmdmmlllllmd',
  '....mmmdmmmmmmddbbblbbbd',
  '.....bbbbbbbbbbbbbblbbbb',
]

/** The z's of a nap, in the order they appear: each higher and larger. */
const SNORES = [
  { left: 11, top: 10, art: ['sss', '..s', 's..', 'sss'] },
  { left: 7, top: 5, art: ['ssss', '..s.', '.s..', 'ssss'] },
  { left: 1, top: 0, art: ['sssss', '...s.', '..s..', '.s...', 'sssss'] },
]

const PAW = ['b.b.b', 'bbbbb', '.bbb.', '.bbb.', '..dd.', '..ddd', '...dd', '...dd']

/** Scraps, seven pixels by six: apple core, pizza slice, chocolate chip cookie, drumstick, candy cane. */
export const TRASH = [
  ['...og..', '.rrorr.', '..ccc..', '..cnc..', '..ccc..', '.rrrrr.'],
  ['ooooooo', 'oyyyryo', '.yryyy.', '.yyyry.', '..yyy..', '...y...'],
  ['.ooooo.', 'ooeoooo', 'oooooeo', 'oeooooo', 'oooeooo', '.ooooo.'],
  ['..ooo..', '.oyooo.', '.ooood.', '..ood..', '...c...', '..c.c..'],
  ['.rccrr.', 'rr..cc.', 'cc..rr.', '....cc.', '....rr.', '....cc.'],
]
const EVERYDAY = [0, 1, 2, 3]
const DECEMBER = [4, 0, 1, 4, 2, 3]

/** What he finds to eat, as places in `TRASH`, by the person's local calendar. */
export const menuAt = (now: number): number[] => (new Date(now).getMonth() === 11 ? DECEMBER : EVERYDAY)

export const TRASH_WIDTH = 7
export const TRASH_HEIGHT = 6
export const BITES = 4
/** Where the litter lies, in the drawing's pixels, when he stands over it. */
export const REACH = 25

/** Where each leg stands in the four steps of a walk: [column, rows lifted]. */
const STEPS = [
  [[7, 0], [12, 1], [17, 1], [22, 0]],
  [[8, 0], [11, 0], [18, 0], [21, 0]],
  [[9, 1], [10, 0], [19, 0], [20, 1]],
  [[8, 0], [11, 0], [18, 0], [21, 0]],
]

/** `bites` is null while he is still bending down for it. */
export type Meal = { kind: number; bites: number | null; chew: number }
export type Pose = { step: number; wave: number | null; isLeft: boolean; meal?: Meal | null; isNapping?: boolean; snores?: number; isSitting?: boolean; hat: HatChoice }
export type Run = { x: number; y: number; length: number; color: string }

const blank = (width: number, height: number): string[][] =>
  Array.from({ length: height }, () => Array(width).fill('.'))

const stamp = (grid: string[][], art: readonly string[], left: number, top: number) =>
  art.forEach((row, y) => [...row].forEach((pixel, x) => {
    const line = grid[top + y]
    if (pixel !== '.' && line && left + x < line.length) line[left + x] = pixel
  }))

const toRuns = (grid: string[][], isLeft: boolean, colors: Record<string, string> = COLORS): Run[] =>
  grid.flatMap((row, y) => {
    const line = isLeft ? [...row].reverse() : row
    const found: Run[] = []
    line.forEach((pixel, x) => {
      const last = found[found.length - 1]
      const color = colors[pixel]
      if (!color) return
      if (last && last.color === color && last.x + last.length === x) last.length += 1
      else found.push({ x, y, length: 1, color })
    })
    return found
  })

/** What is left of a piece after some bites, taken from its upper corner. */
const bitten = (kind: number, bites: number): string[] =>
  (TRASH[kind % TRASH.length] ?? []).map((row, y) =>
    [...row].map((pixel, x) => (x + y < bites * 3 ? '.' : pixel)).join(''))

/** A piece lying on the ground, as horizontal runs of one color. */
export const trashRuns = (kind: number, isLeft: boolean): Run[] => {
  const grid = blank(TRASH_WIDTH, TRASH_HEIGHT)
  stamp(grid, bitten(kind, 0), 0, 0)
  return toRuns(grid, isLeft)
}

/** The drawing as horizontal runs of one color. */
export const runs = ({ step, wave, isLeft, meal = null, isNapping = false, snores = 0, isSitting = false, hat }: Pose): Run[] => {
  const grid = blank(WIDTH, HEIGHT)
  const worn = HATS[hat.name]
  const colors = worn
    ? { ...COLORS, M: COLOR_NAMES[hat.color ?? ''] ?? worn.main, A: worn.trim }
    : COLORS
  const put = (art: readonly string[], left: number, top: number) => stamp(grid, art, left, top + HEADROOM)
  const putHead = (art: readonly string[], top: number) => {
    put(art, 15, top)
    if (worn) put(worn.art, 15, top + 3 - worn.art.length)
  }

  if (isNapping) {
    // Curled low with his legs tucked under him and his eyes shut.
    put(BODY, 0, 7)
    putHead(HEAD.map((row, y) => (y === 7 ? row.replace(/[we]/g, 'k') : row.replace(/e/g, 'l'))), 7)
    SNORES.slice(0, snores).forEach(({ left, top, art }) => {
      // The drawing is mirrored when he faces left, and a z must still read as one.
      stamp(grid, isLeft ? art.map(row => [...row].reverse().join('')) : art, left, top)
    })
    return toRuns(grid, isLeft, colors)
  }

  if (isSitting) {
    put(SITTING, 3, 9)
    putHead(HEAD, 1)
    return toRuns(grid, isLeft, colors)
  }

  const isBending = meal !== null && meal.bites === null
  const isEating = meal !== null && meal.bites !== null
  const isWalking = wave === null && meal === null

  const legs = STEPS[isWalking ? step % STEPS.length : 1] ?? []
  legs.forEach(([x = 0, lift = 0], i) => {
    // A front paw is busy holding the food.
    if (isEating && i === 3) return
    const isNear = i === 0 || i === 3
    put([isNear ? 'ddd' : 'bbb', 'bbb', 'bbbb'], x, 17 - lift)
  })
  put(BODY, 0, 4)

  if (isBending) put(bitten(meal.kind, 0), REACH, BODY_HEIGHT - TRASH_HEIGHT)
  putHead(HEAD, isBending ? 5 : 1 + (isWalking ? step % 2 : isEating ? meal.chew % 2 : 0))
  if (wave !== null) put(PAW, 9 + (wave % 2), 3)

  if (isEating) {
    put(bitten(meal.kind, meal.bites ?? 0), 22, 12)
    put(['...bb', 'bbbbb', 'dbbb.'], 22, 16)
    const crumb = (TRASH[meal.kind % TRASH.length]?.[2] ?? 'c').replace(/\./g, '')[0] ?? 'c'
    if (meal.chew % 2 === 1) put([crumb + '..', '..' + crumb], 28, 17)
    else put(['.' + crumb, crumb], 29, 18)
  }

  return toRuns(grid, isLeft, colors)
}

/** A still picture, for the surfaces that do not animate. */
export const picture = (hat: HatChoice): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * 3}" height="${HEIGHT * 3}" viewBox="0 0 ${WIDTH} ${HEIGHT}" shape-rendering="crispEdges">` +
  runs({ step: 0, wave: 0, isLeft: false, hat })
    .map(run => `<rect x="${run.x}" y="${run.y}" width="${run.length}" height="1" fill="${run.color}"/>`)
    .join('') +
  '</svg>'
