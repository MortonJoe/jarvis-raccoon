import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { DEFAULT_HAT, HELP, describeHat, hatAt, parseHat, savedHat } from './hats'
import { HEIGHT, WIDTH, menuAt, picture } from './sprite'

const MAX_TRACK = 84
const MIN_TRACK = 18
const ROWS = 4
/** Points to a pixel of the still picture. */
const PICTURE_SCALE = 1.5

const hat = atom({ plugin: 'jarvis-raccoon', key: 'hat' } as const, DEFAULT_HAT)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'hat',
      description: 'Choose the hat Jarvis the raccoon wears',
      argumentHint: '[hat, none or auto] [color]',
      immediate: true,
    })
    const saved = savedHat(await $.store.get('hat'))
    await update($, hat, () => saved)

    return next(e)
  })

  on('command.run', { command: 'hat' }, async ($, e) => {
    if (e.args.trim() === '') {
      const current = await read($, hat)
      const worn = describeHat(hatAt(current, await $.clock.now()))
      const why = current.name === 'auto' ? ' (following the season)' : ''

      return { text: `Jarvis is wearing: ${worn}${why}.\n${HELP}`, isTextDisplayOnly: true }
    }

    const choice = parseHat(e.args)
    if (choice === null) {
      return { text: `Jarvis doesn't own that one.\n${HELP}`, isTextDisplayOnly: true }
    }

    await update($, hat, () => choice)
    await $.store.set('hat', choice)

    const worn = describeHat(hatAt(choice, await $.clock.now()))
    const text = choice.name === 'auto'
      ? `Jarvis will follow the season. Right now he is wearing: ${worn}.`
      : `Jarvis is now wearing: ${worn}. /hat auto goes back to the season's.`

    return { text, isTextDisplayOnly: true }
  })

  // Desktop: he floats over the message box's top edge, with no card round him.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }

    const { Box, Client } = $.ui.resolve(e)
    const now = await $.clock.now()
    const worn = hatAt(await read($, hat), now)
    // The message box is centered: what is free on its right is free on its left.
    const promptColumns = e.props.floatColumns - 2 * e.props.maxColumns - 4
    const track = Math.max(MIN_TRACK, Math.min(MAX_TRACK, promptColumns))

    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={2} width={track} height={ROWS}>
          <Client key="pacer" module="./pacer.tsx" props={{ isWorking: e.props.isWorking, hat: worn, menu: menuAt(now) }} width={track} height={ROWS} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.surface === 'desktop') {
      return next(e)
    }

    if (e.surface === 'terminal') {
      const { Text } = $.ui.resolve(e)

      return <Text>{e.props.isWorking ? 'ᘛ(◕ᴥ◕)ᘚ' : 'ᘛ(-ᴥ-)ᘚ zz'}</Text>
    }

    const { Svg } = $.ui.resolve(e)
    const worn = hatAt(await read($, hat), await $.clock.now())

    return (
      <Svg
        source={picture(worn)}
        alt={`Jarvis the raccoon, waving, with ${describeHat(worn)}`}
        width={WIDTH * PICTURE_SCALE}
        height={HEIGHT * PICTURE_SCALE}
      />
    )
  })
}
