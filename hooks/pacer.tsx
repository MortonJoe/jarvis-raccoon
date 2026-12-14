import type { ClientModule } from 'claude-code'

import type { HatChoice } from '../types'

import { BITES, HEIGHT, REACH, TRASH_HEIGHT, TRASH_WIDTH, WIDTH, runs, trashRuns } from './sprite'
import type { Run } from './sprite'

// A character cell is about twice as tall as it is wide, so these are square.
const PIXEL_COLUMNS = 0.25
const PIXEL_ROWS = 0.125
const SPRITE_COLUMNS = WIDTH * PIXEL_COLUMNS
const SPRITE_ROWS = HEIGHT * PIXEL_ROWS
/** The region is whole rows; he stands on its bottom edge. */
const REGION_ROWS = Math.ceil(SPRITE_ROWS)
const TICK_MS = 130
const WAVE_TICKS = 16
const STROLL = 0.13
const TROT = 0.3
/** About ninety seconds asleep after each idle walk. */
const NAP_TICKS = 700
/** How long each z of a nap shows before the next joins it. */
const SNORE_TICKS = 8
/** About ten seconds sitting, between scraps and before a nap. */
const PAUSE_TICKS = 77
const BEND_TICKS = 4
const BITE_TICKS = 6
const MEAL_TICKS = BEND_TICKS + BITES * BITE_TICKS
// Neighbouring pixels overlap a little so no seam shows between them.
const OVERLAP = 0.03

/** A piece of litter; `at` is where he stands, facing `isLeft`, to eat it. */
type Trash = { kind: number; at: number; isLeft: boolean }
type State = {
  x: number
  step: number
  isLeft: boolean
  waveLeft: number
  trash: Trash | null
  /** Ticks into the current meal; null while he is not eating. */
  eating: number | null
  meals: number
  napLeft: number
  pauseLeft: number
}
type Props = { isWorking: boolean; hat: HatChoice; menu: number[] }

const START: State = { x: 0, step: 0, isLeft: false, waveLeft: 0, trash: null, eating: null, meals: 0, napLeft: 0, pauseLeft: 0 }
let isWorking = false
let menu: number[] = []

/** Drops the next piece a short walk ahead, or behind him near an end. */
const litter = (now: State, end: number): Trash => {
  const ahead = now.isLeft ? now.x : end - now.x
  const isLeft = ahead < 5 ? !now.isLeft : now.isLeft
  const distance = 5 + ((now.meals * 5) % 9)
  const at = Math.min(end, Math.max(0, now.x + (isLeft ? -distance : distance)))
  return { kind: menu[now.meals % menu.length] ?? 0, at, isLeft }
}

const advance = (now: State, end: number): State => {
  // New work cuts short the sit and the nap that follow an idle walk.
  if (isWorking && now.napLeft > 0) return { ...now, napLeft: 0, pauseLeft: 0 }

  if (now.eating !== null) {
    const eating = now.eating + 1
    return eating < MEAL_TICKS
      ? { ...now, eating }
      : { ...now, eating: null, trash: null, meals: now.meals + 1, pauseLeft: PAUSE_TICKS }
  }

  if (isWorking) {
    if (now.pauseLeft > 0) return { ...now, waveLeft: 0, napLeft: 0, pauseLeft: now.pauseLeft - 1 }
    const trash = now.trash && now.trash.at <= end ? now.trash : litter(now, end)
    const isLeft = trash.at === now.x ? trash.isLeft : trash.at < now.x
    const gap = Math.abs(trash.at - now.x)
    const next = { ...now, trash, isLeft, waveLeft: 0, napLeft: 0 }
    return gap <= TROT
      ? { ...next, x: trash.at, isLeft: trash.isLeft, eating: 0 }
      : { ...next, x: now.x + (isLeft ? -TROT : TROT), step: (now.step + 0.5) % 4 }
  }

  if (now.waveLeft > 0) {
    const waveLeft = now.waveLeft - 1
    return { ...now, trash: null, waveLeft, isLeft: waveLeft === 0 ? now.x > 0 : now.isLeft, napLeft: waveLeft === 0 ? NAP_TICKS : 0, pauseLeft: waveLeft === 0 ? PAUSE_TICKS : 0 }
  }

  if (now.pauseLeft > 0) return { ...now, trash: null, pauseLeft: now.pauseLeft - 1 }

  if (now.napLeft > 0) return { ...now, trash: null, napLeft: now.napLeft - 1 }

  const x = Math.min(end, Math.max(0, now.x + (now.isLeft ? -STROLL : STROLL)))
  const isAtEnd = now.isLeft ? x === 0 : x === end
  return { ...now, trash: null, pauseLeft: 0, x, step: (now.step + 0.25) % 4, waveLeft: isAtEnd ? WAVE_TICKS : 0 }
}

const Pacer: ClientModule<Props, State> = (props, surface) => {
  isWorking = props.isWorking
  menu = props.menu

  if (surface.state === undefined) {
    surface.setState(START)
    surface.every(TICK_MS, () => {
      if (!surface.isWindowFocused || surface.isMotionReduced || surface.columns === 0) return
      surface.setState(advance(surface.state ?? START, Math.max(0, surface.columns - SPRITE_COLUMNS)))
    })
  }

  const { Box } = surface.elements
  const { x, step, isLeft, waveLeft, trash, eating, napLeft, pauseLeft } = surface.state ?? START
  const wave = waveLeft > 0 ? Math.floor(waveLeft / 2) : null
  const meal = trash && eating !== null
    ? {
        kind: trash.kind,
        bites: eating < BEND_TICKS ? null : Math.floor((eating - BEND_TICKS) / BITE_TICKS),
        chew: Math.floor(eating / 2),
      }
    : null

  const draw = (pixels: Run[], columns: number, rows: number) =>
    pixels.map(run => (
      <Box
        position="absolute"
        left={run.x * PIXEL_COLUMNS}
        right={columns - (run.x + run.length) * PIXEL_COLUMNS - OVERLAP}
        top={run.y * PIXEL_ROWS}
        bottom={rows - (run.y + 1) * PIXEL_ROWS - OVERLAP / 2}
        backgroundColor={run.color}
      />
    ))

  const trashColumns = TRASH_WIDTH * PIXEL_COLUMNS
  const trashRows = TRASH_HEIGHT * PIXEL_ROWS
  const reach = (trash?.isLeft ? WIDTH - REACH - TRASH_WIDTH : REACH) * PIXEL_COLUMNS

  return (
    <Box width="100%" height={REGION_ROWS}>
      {trash && eating === null ? (
        <Box position="absolute" left={trash.at + reach} top={REGION_ROWS - trashRows} width={trashColumns} height={trashRows}>
          {draw(trashRuns(trash.kind, trash.isLeft), trashColumns, trashRows)}
        </Box>
      ) : null}
      <Box position="absolute" left={x} top={REGION_ROWS - SPRITE_ROWS} width={SPRITE_COLUMNS} height={SPRITE_ROWS}>
        {draw(runs({ step: Math.floor(step), wave, isLeft, meal, isSitting: pauseLeft > 0, isNapping: pauseLeft === 0 && napLeft > 0, snores: Math.floor((NAP_TICKS - napLeft) / SNORE_TICKS) % 4, hat: props.hat }), SPRITE_COLUMNS, SPRITE_ROWS)}
      </Box>
    </Box>
  )
}

export default Pacer
