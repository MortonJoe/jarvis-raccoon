# Jarvis the raccoon

A small pixel-art raccoon who lives on top of the message box in Claude Code.

- **While Claude is idle**, he strolls across, waves a paw, sits for a moment, and naps for about 90 seconds, z's and all.
- **While Claude is working**, he finds food scraps and eats them: an apple core, a slice of pizza, a chocolate chip cookie and a drumstick. In December he finds candy canes too. He sits between courses.
- **When the window is in the background**, or reduced motion is on, he stands still.

He is animated in the Code tab of the Claude desktop app. In a terminal he is a small text face above the prompt, and in VS Code and the mobile apps he is a still picture.

Built and tested with Claude Code 2.1.345. Older versions may not support the layer he walks on.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install jarvis-raccoon --marketplace MortonJoe/jarvis-raccoon
```

From a shell:

```bash
claude plugin install jarvis-raccoon --marketplace MortonJoe/jarvis-raccoon
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `MortonJoe/jarvis-raccoon`, then **Add plugin**.

## Hats

His hats follow your computer's calendar:

- **March to May**: flower crown
- **October and November**: pumpkin cap
- **December**: Santa hat
- **The rest of the year**: no hat

To choose for yourself, type `/hat` and a name. Your choice stays on all year, until you change it or go back to the calendar with `/hat auto`.

| Command | He wears |
|---|---|
| `/hat santa` | Santa hat |
| `/hat beanie` | woolly winter hat |
| `/hat lights` | string of festive lights |
| `/hat star` | star on a headband |
| `/hat flowers` | flower crown |
| `/hat birthday` | birthday cake hat with lit candles |
| `/hat pumpkin` | pumpkin cap |
| `/hat none` | no hat |
| `/hat auto` | whatever the season calls for (the default) |

Add a color to any hat, such as `/hat beanie green`: red, orange, gold, green, teal, blue, purple, pink, white or black. `/hat` alone shows what he is wearing. Your choice is remembered between sessions. The terminal's text face has no hat.

## Changing him

- `hooks/sprite.ts`: the pixel art, colors and menu
- `hooks/hats.ts`: the hats, their colors and the seasons
- `hooks/pacer.tsx`: his speed, naps and meals
- `hooks/register.tsx`: where he appears

Run the tests with `claude plugin test .`
