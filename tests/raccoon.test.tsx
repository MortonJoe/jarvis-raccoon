import { expect, test } from 'claude-code/testing'

const band = {
  plugin: 'jarvis-raccoon', component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 9 }, view: {} },
} as const

test('he walks to the far end, waves, and walks back', async $ => {
  const ui = await $.ui.mount({
    plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: false, view: {} },
  })
  await ui.resize({ columns: 72, rows: 5 })
  const sprite = async () => {
    const boxes = await ui.findAll({ type: 'Box', in: 'pacer' })
    if (!boxes.some(box => box.props.width === 16)) throw new Error(JSON.stringify(boxes.slice(0, 4)).slice(0, 900))
    const found = boxes.find(box => box.props.width === 16 && box.props.height === 5)
    return Number(found?.props.left)
  }
  const places: number[] = []
  for (let i = 0; i < 160; i += 1) {
    places.push(await sprite())
    await ui.advance(1300)
  }
  const far = places.indexOf(Math.max(...places))
  expect(places[0]).toBe(0)
  expect(places[far]).toBe(72 - 16)
  expect(Math.min(...places.slice(far))).toBe(0)
  await ui.unmount()
})

test('while working he walks to litter, eats it, and finds more', async $ => {
  const ui = await $.ui.mount({
    plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: true, view: {} },
  })
  await ui.resize({ columns: 72, rows: 5 })
  const isLittered = async () =>
    (await ui.findAll({ type: 'Box', in: 'pacer' })).some(box => box.props.width === 3.5)
  const spells: boolean[] = []
  for (let i = 0; i < 900; i += 1) {
    await ui.advance(130)
    const now = await isLittered()
    if (spells[spells.length - 1] !== now) spells.push(now)
  }
  // Each true is a piece on the ground, each false a meal.
  expect(spells.length).toBeGreaterThan(8)
  await ui.unmount()
})

test('other surfaces keep a still Jarvis', async $ => {
  for (const surface of ['vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...band, surface })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})
