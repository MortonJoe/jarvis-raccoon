/** `name` is a hat's, `none`, or `auto` for the season's; `color` a color's name, or null for its own. */
export type HatChoice = { name: string; color: string | null }

declare module 'claude-code' {
  interface PluginState {
    'jarvis-raccoon': { hat: HatChoice }
  }
}
