import type { Register } from 'claude-code'

import { HEIGHT, WIDTH, picture } from './sprite'

const MAX_TRACK = 84
const MIN_TRACK = 18

export const register: Register = on => {
  // Desktop: he floats over the message box's top edge, with no card round him.
  on('ui.render', { component: 'BesidePrompt' }, ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }

    const { Box, Client } = $.ui.resolve(e)
    // The message box is centered: what is free on its right is free on its left.
    const promptColumns = e.props.floatColumns - 2 * e.props.maxColumns - 4
    const track = Math.max(MIN_TRACK, Math.min(MAX_TRACK, promptColumns))

    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={2} width={track} height={5}>
          <Client key="pacer" module="./pacer.tsx" props={{ isWorking: e.props.isWorking }} width={track} height={5} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if (e.props.hasSurvey || e.surface === 'desktop') {
      return next(e)
    }

    if (e.surface === 'terminal') {
      const { Text } = $.ui.resolve(e)

      return <Text>{e.props.isWorking ? 'ᘛ(◕ᴥ◕)ᘚ' : 'ᘛ(-ᴥ-)ᘚ zz'}</Text>
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={picture()} alt="Jarvis the raccoon, waving" width={WIDTH * 3} height={HEIGHT * 3} />
  })
}
