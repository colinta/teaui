/**
 * Props that a view changes itself and reports through a handler, e.g. an
 * Input's `value` and `onChange`. When Elm controls such a prop, a render
 * computed before Elm saw the change would put the old value back (fast
 * typing would lose characters). The host keeps the value the view reported
 * until a render acknowledges the event.
 *
 * Each entry maps a handler to a function from its arguments to the props it
 * changed.
 */
type ControlledProps = Record<
  string,
  (args: readonly unknown[]) => Record<string, unknown>
>

const value = (args: readonly unknown[]) => ({value: args[0]})

export const CONTROLLED: Record<string, ControlledProps> = {
  'tui-input': {onChange: value},
  'tui-checkbox': {onChange: value},
  'tui-toggle': {onChange: value},
  'tui-slider': {onChange: value},
  'tui-radio-group': {onChange: value},
  'tui-font-style': {onChange: value},
  'tui-toggle-group': {onChange: args => ({selected: args[1]})},
  'tui-page': {onChange: args => ({activeIndex: args[0]})},
  'tui-drawer': {onToggle: args => ({isOpen: args[0]})},
  'tui-scrollable': {onOffsetChange: args => ({offset: args[0]})},
  'tui-calendar': {onChangeVisible: args => ({visibleDate: args[0]})},
  'tui-window': {
    onMove: args => {
      const position = args[0] as {x: number; y: number}
      return {x: position.x, y: position.y}
    },
    onResize: args => {
      const size = args[0] as {width: number; height: number}
      return {width: size.width, height: size.height}
    },
    onMinimize: args => ({isMinimized: args[0]}),
    onMaximize: args => ({isMaximized: args[0]}),
  },
}

export function controlledProps(
  type: string,
  handler: string,
  args: readonly unknown[],
): Record<string, unknown> | undefined {
  return CONTROLLED[type]?.[handler]?.(args)
}
