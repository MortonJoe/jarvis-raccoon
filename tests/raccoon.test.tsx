import { expect, mock, test } from 'claude-code/testing'

const band = {
  plugin: 'jarvis-raccoon', component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 9 }, view: {} },
} as const

test('he walks to the far end, waves, and walks back', async ($, on) => {
  mock.clock(on)
  const ui = await $.ui.mount({
    plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: false, view: {} },
  })
  await ui.resize({ columns: 72, rows: 7 })
  const sprite = async () => {
    const boxes = await ui.findAll({ type: 'Box', in: 'pacer' })
    if (!boxes.some(box => box.props.width === 16)) throw new Error(JSON.stringify(boxes.slice(0, 4)).slice(0, 900))
    const found = boxes.find(box => box.props.width === 16 && box.props.height === 7)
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

test('while working he walks to litter, eats it, and finds more', async ($, on) => {
  mock.clock(on)
  const ui = await $.ui.mount({
    plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: true, view: {} },
  })
  await ui.resize({ columns: 72, rows: 7 })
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

test('other surfaces keep a still Jarvis', async ($, on) => {
  mock.clock(on)
  for (const surface of ['vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...band, surface })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})

test('/hat changes his hat, remembers it, and refuses what he lacks', async ($, on) => {
  mock.store(on)
  mock.clock(on, { now: new Date(2026, 11, 13).getTime() })
  on('command.register', () => ({ value: { command: 'hat' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ask = (args: string) => $.command.run({
    command: 'hat', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 },
  })
  const worn = async () => {
    const ui = await $.ui.mount({ ...band, surface: 'vscode' })
    const alt = (await ui.find({ type: 'Svg' }))?.props.alt
    await ui.unmount()
    return String(alt)
  }

  await start()
  expect(await worn()).toMatch(/Santa hat/)
  await ask('Beanie green')
  expect(await worn()).toMatch(/green woolly winter hat/)
  const { text } = await ask('fez')
  expect(String(text)).toMatch(/birthday/)
  expect(await worn()).toMatch(/green woolly winter hat/)
  await start()
  expect(await worn()).toMatch(/green woolly winter hat/)
  await ask('auto')
  expect(await worn()).toMatch(/Santa hat/)
  await ask('none')
  expect(await worn()).toMatch(/no hat/)
})

test('left to himself, his hats follow the calendar', async ($, on) => {
  const clock = mock.clock(on, { now: new Date(2026, 0, 1).getTime() })
  const wornAt = async (time: Date) => {
    await clock.set(time.getTime())
    const ui = await $.ui.mount({ ...band, surface: 'vscode' })
    const alt = (await ui.find({ type: 'Svg' }))?.props.alt
    await ui.unmount()
    return String(alt).replace('Jarvis the raccoon, waving, with ', '')
  }

  // Each changeover is at local midnight.
  expect(await wornAt(new Date(2026, 1, 28, 23, 59))).toBe('no hat')
  expect(await wornAt(new Date(2026, 2, 1))).toBe('flower crown')
  expect(await wornAt(new Date(2026, 3, 15))).toBe('flower crown')
  expect(await wornAt(new Date(2026, 4, 31, 23, 59))).toBe('flower crown')
  for (let month = 5; month < 9; month += 1) {
    expect(await wornAt(new Date(2026, month, 1))).toBe('no hat')
  }
  expect(await wornAt(new Date(2026, 8, 30, 23, 59))).toBe('no hat')
  expect(await wornAt(new Date(2026, 9, 1))).toBe('pumpkin cap')
  expect(await wornAt(new Date(2026, 10, 30, 23, 59))).toBe('pumpkin cap')
  expect(await wornAt(new Date(2026, 11, 1))).toBe('Santa hat')
  expect(await wornAt(new Date(2026, 11, 31, 23, 59))).toBe('Santa hat')
  expect(await wornAt(new Date(2027, 0, 1))).toBe('no hat')
})

test('candy canes are on the menu in December alone', async ($, on) => {
  const clock = mock.clock(on, { now: new Date(2026, 0, 1).getTime() })
  for (let month = 0; month < 12; month += 1) {
    await clock.set(new Date(2026, month, 15).getTime())
    const ui = await $.ui.mount({
      plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
      props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: true, view: {} },
    })
    const { menu } = (await ui.find({ type: 'Client' }))?.props.props as { menu: number[] }
    expect(menu.includes(4)).toBe(month === 11)
    // He draws and eats what is on it without fault.
    await ui.resize({ columns: 72, rows: 7 })
    await ui.advance(20000)
    expect((await ui.findAll({ type: 'Box', in: 'pacer' })).length).toBeGreaterThan(50)
    await ui.unmount()
  }
})

test("z's drift up while he naps, and only then", async ($, on) => {
  mock.clock(on)
  const ui = await $.ui.mount({
    plugin: 'jarvis-raccoon', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 12, floatRows: 20, floatColumns: 100, isWorking: false, view: {} },
  })
  // As wide as he is, so he waves, sits and naps without a walk.
  await ui.resize({ columns: 16, rows: 7 })
  const inkOfZs = async () =>
    (await ui.findAll({ type: 'Box', in: 'pacer' })).filter(box => box.props.backgroundColor === '#9fb0ba').length
  const seen: number[] = []
  for (let i = 0; i < 260; i += 1) {
    await ui.advance(130)
    seen.push(await inkOfZs())
  }
  // Waving and sitting take the first 94 ticks.
  expect(Math.max(...seen.slice(0, 90))).toBe(0)
  expect([...new Set(seen.slice(100))].sort((a, b) => a - b)).toEqual([0, 4, 8, 13])
  await ui.unmount()
})
