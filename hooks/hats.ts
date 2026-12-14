import type { HatChoice } from '../types'

type Hat = { art: readonly string[]; main: string; trim: string; about: string }

/**
 * Sixteen pixels wide, as his head is; the last row sits on his brow. `M` is
 * the hat's main color and `A` its trim, the rest are the drawing's own.
 */
export const HATS: Record<string, Hat> = {
  santa: {
    about: 'Santa hat', main: '#c8323c', trim: '#f7f1ec',
    art: [
      '......MMMM......', '.....MMMMMMM....', '....MMMMMMMMMM..', '....MMMMMMMM.AAA',
      '....MMMMMMMM.AAA', '...AAAAAAAAAA...', '...AAAAAAAAAA...',
    ],
  },
  beanie: {
    about: 'woolly winter hat', main: '#3f78b5', trim: '#eef1f3',
    art: [
      '......AAAA......', '......AAAA......', '.....MMMMMM.....', '....MMMMMMMM....',
      '....MAMAMAMA....', '....AMAMAMAM....', '...MMMMMMMMMM...',
    ],
  },
  lights: {
    about: 'string of festive lights', main: '#4d94d8', trim: '#f2c14e',
    art: ['....A..M..A.....', '...gggggggggg...', '....r..A..r..M..'],
  },
  star: {
    about: 'star on a headband', main: '#f2c14e', trim: '#c9803a',
    art: [
      '.......MM.......', '.......MM.......', '....MMMMMMMM....', '.....MMMMMM.....',
      '.....MM..MM.....', '...AAAAAAAAAA...',
    ],
  },
  flowers: {
    about: 'flower crown', main: '#e38bb0', trim: '#f0e2d8',
    art: ['....M...A...M...', '...MyM.AyA.MyM..', '...gMgggAgggMg..'],
  },
  birthday: {
    about: 'birthday cake hat with lit candles', main: '#e38bb0', trim: '#f2c14e',
    art: [
      '.....A..A..A....', '.....s..s..s....', '.....s..s..s....', '....MMMMMMMM....',
      '....MoMMoMMo....', '....oooooooo....', '....MMMMMMMM....', '...wwwwwwwwww...',
    ],
  },
  pumpkin: {
    about: 'pumpkin cap', main: '#e0822f', trim: '#b8601d',
    art: ['........gg......', '.......gg.......', '.....MAMMAM.....', '....MMAMMAMM....', '....MMAMMAMM....'],
  },
}

export const COLOR_NAMES: Record<string, string> = {
  red: '#c8323c', orange: '#e0822f', gold: '#f2c14e', green: '#4f8f4a', teal: '#3f9c98', blue: '#3f78b5',
  purple: '#8a5cc2', pink: '#e38bb0', white: '#f7f1ec', black: '#4b4f63',
}

const NO_HAT: HatChoice = { name: 'none', color: null }

/** What he wears by himself, by month (1 to 12); no hat in the months not named. */
const SEASONS: Record<number, string> = {
  3: 'flowers', 4: 'flowers', 5: 'flowers', 10: 'pumpkin', 11: 'pumpkin', 12: 'santa',
}

/** Until a person chooses, his hats follow the calendar. */
export const DEFAULT_HAT: HatChoice = { name: 'auto', color: null }

/** The hat to draw for a choice at a time, by the person's local calendar. */
export const hatAt = (choice: HatChoice, now: number): HatChoice => {
  if (choice.name !== 'auto') return choice
  const name = SEASONS[new Date(now).getMonth() + 1]
  return name === undefined ? NO_HAT : { name, color: null }
}

export const HELP = [
  `Hats: ${Object.keys(HATS).join(', ')}, or none.`,
  'auto follows the season: flowers from March to May, pumpkin in October and November, Santa hat in December, no hat otherwise.',
  `Colors, if you like: ${Object.keys(COLOR_NAMES).join(', ')}.`,
  'For example: /hat beanie green',
].join('\n')

/** The hat asked for in the words after `/hat`, or null when one is unknown. */
export const parseHat = (args: string): HatChoice | null => {
  const [name = '', color, ...rest] = args.trim().toLowerCase().split(/\s+/)
  if (rest.length > 0) return null
  if (name === 'none' || name === 'auto') return color === undefined ? { name, color: null } : null
  if (!Object.hasOwn(HATS, name)) return null
  if (color !== undefined && !Object.hasOwn(COLOR_NAMES, color)) return null
  return { name, color: color ?? null }
}

/** A choice saved by any version, or the default when it is not one of ours. */
export const savedHat = (value: unknown): HatChoice => {
  if (typeof value !== 'object' || value === null || !('name' in value)) return DEFAULT_HAT
  const color = 'color' in value && typeof value.color === 'string' ? value.color : ''
  return parseHat(`${String(value.name)} ${color}`) ?? DEFAULT_HAT
}

export const describeHat = ({ name, color }: HatChoice): string =>
  name === 'none' ? 'no hat' : `${color ? `${color} ` : ''}${HATS[name]?.about ?? name}`
