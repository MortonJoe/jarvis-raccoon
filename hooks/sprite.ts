export const WIDTH = 32
export const HEIGHT = 20

export const COLORS: Record<string, string> = {
  k: '#2b2021', b: '#4a3837', d: '#63504b', m: '#85706a', l: '#c4aca0', c: '#f0e2d8',
  p: '#a97f78', n: '#130d0e', e: '#7a4e36', w: '#ffffff', r: '#c23b50', R: '#8d2136',
  g: '#6f9a4a', y: '#f2c14e', o: '#c9803a', s: '#9fb0ba', S: '#6f828d',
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

const PAW = ['b.b.b', 'bbbbb', '.bbb.', '.bbb.', '..dd.', '..ddd', '...dd', '...dd']

/** Scraps, seven pixels by six: apple core, pizza slice, fish bones, drumstick. */
export const TRASH = [
  ['...og..', '.rrorr.', '..ccc..', '..cnc..', '..ccc..', '.rrrrr.'],
  ['ooooooo', 'oyyyryo', '.yryyy.', '.yyyry.', '..yyy..', '...y...'],
  ['.....ss', 's.s.sss', 'ss.s.ns', 'sssssss', 'ss.s.ss', 's.s.ss.'],
  ['..ooo..', '.oyooo.', '.ooood.', '..ood..', '...c...', '..c.c..'],
]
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
export type Pose = { step: number; wave: number | null; isLeft: boolean; meal?: Meal | null; isNapping?: boolean; isSitting?: boolean }
export type Run = { x: number; y: number; length: number; color: string }

const blank = (width: number, height: number): string[][] =>
  Array.from({ length: height }, () => Array(width).fill('.'))

const stamp = (grid: string[][], art: readonly string[], left: number, top: number) =>
  art.forEach((row, y) => [...row].forEach((pixel, x) => {
    const line = grid[top + y]
    if (pixel !== '.' && line && left + x < line.length) line[left + x] = pixel
  }))

const toRuns = (grid: string[][], isLeft: boolean): Run[] =>
  grid.flatMap((row, y) => {
    const line = isLeft ? [...row].reverse() : row
    const found: Run[] = []
    line.forEach((pixel, x) => {
      const last = found[found.length - 1]
      const color = COLORS[pixel]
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
export const runs = ({ step, wave, isLeft, meal = null, isNapping = false, isSitting = false }: Pose): Run[] => {
  const grid = blank(WIDTH, HEIGHT)
  if (isNapping) {
    // Curled low with his legs tucked under him and his eyes shut.
    stamp(grid, BODY, 0, 7)
    stamp(grid, HEAD.map((row, y) => (y === 7 ? row.replace(/[we]/g, 'k') : row.replace(/e/g, 'l'))), 15, 7)
    return toRuns(grid, isLeft)
  }

  if (isSitting) {
    stamp(grid, SITTING, 3, 9)
    stamp(grid, HEAD, 15, 1)
    return toRuns(grid, isLeft)
  }

  const isBending = meal !== null && meal.bites === null
  const isEating = meal !== null && meal.bites !== null
  const isWalking = wave === null && meal === null

  const legs = STEPS[isWalking ? step % STEPS.length : 1] ?? []
  legs.forEach(([x = 0, lift = 0], i) => {
    // A front paw is busy holding the food.
    if (isEating && i === 3) return
    const isNear = i === 0 || i === 3
    stamp(grid, [isNear ? 'ddd' : 'bbb', 'bbb', 'bbbb'], x, 17 - lift)
  })
  stamp(grid, BODY, 0, 4)

  if (isBending) stamp(grid, bitten(meal.kind, 0), REACH, HEIGHT - TRASH_HEIGHT)
  stamp(grid, HEAD, 15, isBending ? 5 : 1 + (isWalking ? step % 2 : isEating ? meal.chew % 2 : 0))
  if (wave !== null) stamp(grid, PAW, 9 + (wave % 2), 3)

  if (isEating) {
    stamp(grid, bitten(meal.kind, meal.bites ?? 0), 22, 12)
    stamp(grid, ['...bb', 'bbbbb', 'dbbb.'], 22, 16)
    const crumb = (TRASH[meal.kind % TRASH.length]?.[2] ?? 'c').replace(/\./g, '')[0] ?? 'c'
    if (meal.chew % 2 === 1) stamp(grid, [crumb + '..', '..' + crumb], 28, 17)
    else stamp(grid, ['.' + crumb, crumb], 29, 18)
  }

  return toRuns(grid, isLeft)
}

/** A still picture, for the surfaces that do not animate. */
export const picture = (): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * 3}" height="${HEIGHT * 3}" viewBox="0 0 ${WIDTH} ${HEIGHT}" shape-rendering="crispEdges">` +
  runs({ step: 0, wave: 0, isLeft: false })
    .map(run => `<rect x="${run.x}" y="${run.y}" width="${run.length}" height="1" fill="${run.color}"/>`)
    .join('') +
  '</svg>'
