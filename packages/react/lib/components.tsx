import React, {forwardRef, useCallback, useMemo, useState} from 'react'
import {createAlignment, isMouseClicked} from '@teaui/core'
import type {
  AnimationFor,
  View,
  Accordion as WrAccordion,
  Align as WrAlign,
  AlignRow as WrAlignRow,
  Alignment as WrAlignment,
  AlignmentPoint,
  AlignmentScope as WrAlignmentScope,
  Alert as WrAlert,
  At as WrAt,
  Badge as WrBadge,
  BarChart as WrBarChart,
  BarChartProps as WrBarChartProps,
  Box as WrBox,
  Breadcrumb as WrBreadcrumb,
  Button as WrButton,
  Callout as WrCallout,
  Calendar as WrCalendar,
  Canvas as WrCanvas,
  Checkbox as WrCheckbox,
  Radio as WrRadio,
  RadioGroup as WrRadioGroup,
  RadioProps as WrRadioProps,
  RadioGroupProps as WrRadioGroupProps,
  Collapsible as WrCollapsible,
  CollapsibleText as WrCollapsibleText,
  Log as WrLog,
  LogLine,
  LineChart as WrLineChart,
  LineChartProps as WrLineChartProps,
  ConsoleLog as WrConsoleLog,
  Desktop as WrDesktop,
  Digits as WrDigits,
  Drawer as WrDrawer,
  Pane as WrPane,
  Picker as WrPicker,
  PickerFilter,
  Pressable as WrPressable,
  Dropdown as WrDropdown,
  FontStyle as WrFontStyle,
  Form as WrForm,
  FormSubmitButton as WrFormSubmitButton,
  Modal as WrModal,
  Geometry as WrGeometry,
  Grid as WrGrid,
  Header as WrHeader,
  HotKey as WrHotKey,
  Keyboard as WrKeyboard,
  Mouse as WrMouse,
  Stack as WrStack,
  ScrollableList as WrScrollableList,
  Table as WrTable,
  Input as WrInput,
  Label as WrLabel,
  Legend as WrLegend,
  AutoLegend as WrAutoLegend,
  Progress as WrProgress,
  Plot as WrPlot,
  Scrollable as WrScrollable,
  Separator as WrSeparator,
  Skeleton as WrSkeleton,
  Slider as WrSlider,
  Space as WrSpace,
  Spinner as WrSpinner,
  Tree as WrTree,
  TrackMouse as WrTrackMouse,
  Page as WrPage,
  Placement as WrPlacement,
  Tabs as WrTabs,
  Toggle as WrToggle,
  ToggleGroup as WrToggleGroup,
  Logo as WrLogo,
  Window as WrWindow,
  WindowTitleBar as WrWindowTitleBar,
  ZStack as WrZStack,
  Column,
  GridColumn,
  SortDirection,
  ViewProps,
} from '@teaui/core'
import {TextProvider, TextStyle} from './components/TextReact.js'
import type {
  GridColumnElement,
  GridColumnsElement,
} from './components/GridReact.js'

type Children = 'children' | 'child'

export type AnimationValues<TView extends View> =
  | AnimationFor<TView>
  | readonly AnimationFor<TView>[]

export interface AnimatedProps<TView extends View> {
  animations?: AnimationValues<TView>
}

type TUIView<
  T extends abstract new (arg: any, ...args: any) => any,
  OmitProps extends keyof ConstructorParameters<T>[0] = Children,
> = Omit<NonNullable<ConstructorParameters<T>[0]>, OmitProps> &
  AnimatedProps<Extract<InstanceType<T>, View>>

type TUIContainer<
  T extends abstract new (arg: any, ...args: any) => any,
  ChildrenProps extends keyof NonNullable<ConstructorParameters<T>[0]> =
    Children,
> = TUIView<T, ChildrenProps> & {[Key in ChildrenProps]?: React.ReactNode}

type Simplify<T> = {[Key in keyof T]: T[Key]} & {}

type WithRef<Props, T> = Props & {ref?: React.Ref<T>}

export type BadgeProps = Simplify<TUIView<typeof WrBadge>>
export type BarChartProps<T = unknown> = Simplify<
  WrBarChartProps<T> & {data: T[]}
>
export type LineChartProps<T = unknown> = Simplify<
  WrLineChartProps<T> & {data: T[]}
>
export type LogProps = Simplify<TUIView<typeof WrLog> & {logs?: LogLine[]}>
export type PlotProps = Simplify<
  TUIView<typeof WrPlot> & {children?: React.ReactNode}
>
export type TrackMouseProps = Simplify<TUIContainer<typeof WrTrackMouse>>
export type BreadcrumbProps = Simplify<TUIView<typeof WrBreadcrumb>>
export type CalendarProps = Simplify<TUIView<typeof WrCalendar>>
export type CanvasProps = Simplify<TUIView<typeof WrCanvas>>
export type CheckboxProps = Simplify<TUIView<typeof WrCheckbox>>
export type RadioProps<T = unknown> = Simplify<Omit<WrRadioProps<T>, Children>>
export type RadioGroupProps<T = unknown> = Simplify<
  Omit<WrRadioGroupProps<T>, Children> & {children?: React.ReactNode}
>
export type CollapsibleTextProps = Simplify<TUIView<typeof WrCollapsibleText>>
export type ConsoleProps = Simplify<TUIView<typeof WrConsoleLog>>
export type DigitsProps = Simplify<TUIView<typeof WrDigits>>
export type FontStyleProps = Simplify<TUIView<typeof WrFontStyle>>
export type FontStyleValue = WrFontStyle['value']
export type GeometryProps = Simplify<TUIContainer<typeof WrGeometry>>
type HeaderViewProps = TUIView<typeof WrHeader>
export type HeaderProps = Simplify<
  Omit<HeaderViewProps, 'text'> & {text?: string; children?: string}
>
export type HeadingProps = AnimatedProps<WrHeader> & {
  text?: string
  children?: string
}
export interface SharedDropdownProps<T>
  extends ViewProps, AnimatedProps<WrDropdown<any, any>> {
  choices: [string, T][]
  title?: string
  formName?: string
  isEnabled?: boolean
}

export interface DropdownSelectOne<T> extends SharedDropdownProps<T> {
  multiple?: false
  selected?: T
  onSelect?: (value: T) => void
}

export interface DropdownSelectMultiple<T> extends SharedDropdownProps<T> {
  multiple: true
  selected?: readonly T[]
  onSelect?: (value: T[]) => void
}

export type DropdownProps<T> = DropdownSelectOne<T> | DropdownSelectMultiple<T>
export interface SharedPickerProps<T>
  extends ViewProps, AnimatedProps<WrPicker<any, any>> {
  choices: [string, T][]
  filterable?: boolean
  filter?: PickerFilter<T>
  wrapAround?: boolean
  formName?: string
  isEnabled?: boolean
}

export interface PickerSelectOne<T> extends SharedPickerProps<T> {
  multiple?: false
  selected?: T
  onSubmit?: (value: T) => void
}

export interface PickerSelectMultiple<T> extends SharedPickerProps<T> {
  multiple: true
  selected?: readonly T[]
  onSubmit?: (values: T[]) => void
}

export type PickerProps<T> = PickerSelectOne<T> | PickerSelectMultiple<T>
export type HotKeyProps = Simplify<TUIView<typeof WrHotKey>>
export type KeyboardProps = Simplify<TUIContainer<typeof WrKeyboard>>
export type MouseProps = Simplify<TUIContainer<typeof WrMouse>>
export type InputProps = Simplify<TUIView<typeof WrInput>>
export type LabelProps = Simplify<
  Omit<TUIView<typeof WrLabel>, 'text' | 'lines'> & {
    text?: string
    children?: string
  }
>
export type LegendProps = Simplify<TUIView<typeof WrLegend>>
export type AutoLegendProps = Simplify<TUIView<typeof WrAutoLegend>>
export type ProgressProps = Simplify<TUIView<typeof WrProgress>>
export type SeparatorProps = Simplify<TUIView<typeof WrSeparator>>
export type SkeletonProps = Simplify<TUIView<typeof WrSkeleton>>
export type SliderProps = Simplify<TUIView<typeof WrSlider>>
export type SpaceProps = Simplify<TUIView<typeof WrSpace>>
export type SpinnerProps = Simplify<TUIView<typeof WrSpinner>>
export type LogoProps = Simplify<TUIView<typeof WrLogo>>
export type ZStackProps = Simplify<TUIContainer<typeof WrZStack>>
export type AtProps = Simplify<TUIContainer<typeof WrAt>>
export type ToggleProps = Simplify<TUIView<typeof WrToggle>>
export type ToggleGroupProps = Simplify<TUIView<typeof WrToggleGroup>>

// Table uses its own prop types since it's generic and TUIView doesn't work well with generics

export type AlertProps = Simplify<TUIContainer<typeof WrAlert>>
export type CalloutProps = Simplify<TUIContainer<typeof WrCallout>>
export type AlignProps = Simplify<TUIContainer<typeof WrAlign>>
export type AlignRowProps = Simplify<TUIContainer<typeof WrAlignRow>>
export type AlignmentProps = Simplify<TUIView<typeof WrAlignment>>
export type AlignmentScopeProps = Simplify<
  TUIContainer<typeof WrAlignmentScope>
>
export type PlacementProps = Simplify<TUIContainer<typeof WrPlacement>>
export type ModalProps = Simplify<TUIContainer<typeof WrModal>>

// "simple" containers
export type BoxProps = Simplify<TUIContainer<typeof WrBox>>
export type ButtonProps = Simplify<TUIContainer<typeof WrButton>>
export type FormProps = Simplify<TUIContainer<typeof WrForm>>
export type FormSubmitButtonProps = Simplify<
  TUIContainer<typeof WrFormSubmitButton>
>
export type CollapsibleProps = Simplify<
  TUIContainer<typeof WrCollapsible, 'collapsed' | 'expanded' | 'children'>
>
export type ScrollableProps = Simplify<TUIContainer<typeof WrScrollable>>
export type StackProps = Simplify<TUIContainer<typeof WrStack>>
export type StyleProps = Simplify<TUIContainer<typeof TextStyle>>
export type TextProps = Simplify<TUIContainer<typeof TextProvider>>

export type PaneProps = Simplify<TUIContainer<typeof WrPane>>
export type PressableProps = Simplify<TUIContainer<typeof WrPressable>>

// "complex" containers
export type AccordionProps = Simplify<TUIContainer<typeof WrAccordion>>
export type AccordionSectionProps = Simplify<
  TUIContainer<typeof WrAccordion.Section>
>
export type DesktopProps = Simplify<TUIContainer<typeof WrDesktop>>
export type WindowProps = Simplify<
  TUIContainer<typeof WrWindow, 'titleBar' | 'children'>
>
export type WindowTitleBarProps = Simplify<
  TUIContainer<typeof WrWindowTitleBar>
>
export type DrawerProps = Simplify<
  TUIContainer<typeof WrDrawer, 'content' | 'drawer' | 'children'>
>
export type GridProps = Simplify<TUIContainer<typeof WrGrid>>
export type GridRowProps = Simplify<TUIContainer<typeof WrGrid.Row>>
export type GridColumnsProps = {children?: React.ReactNode}
export type GridColumnProps = Simplify<GridColumn>
export type PageProps = Simplify<TUIContainer<typeof WrPage>>
export type PageSectionProps = Simplify<TUIContainer<typeof WrPage.Section>>
export type TabsProps = Simplify<TUIContainer<typeof WrTabs>>
export type TabsSectionProps = Simplify<TUIContainer<typeof WrTabs.Section>>

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      // views
      'tui-align': WithRef<AlignProps, WrAlign>
      'tui-badge': WithRef<BadgeProps, WrBadge>
      'tui-bar-chart': WithRef<BarChartProps<any>, WrBarChart<any>>
      'tui-line-chart': WithRef<LineChartProps<any>, WrLineChart<any>>
      'tui-log': WithRef<LogProps, WrLog>
      'tui-plot': WithRef<PlotProps, WrPlot>
      'tui-track-mouse': WithRef<TrackMouseProps, WrTrackMouse>
      'tui-align-row': WithRef<AlignRowProps, WrAlignRow>
      'tui-alignment': WithRef<AlignmentProps, WrAlignment>
      'tui-alignment-scope': WithRef<AlignmentScopeProps, WrAlignmentScope>
      'tui-placement': WithRef<PlacementProps, WrPlacement>
      'tui-br': {}
      'tui-breadcrumb': WithRef<BreadcrumbProps, WrBreadcrumb>
      'tui-calendar': WithRef<CalendarProps, WrCalendar>
      'tui-canvas': WithRef<CanvasProps, WrCanvas>
      'tui-checkbox': WithRef<CheckboxProps, WrCheckbox>
      'tui-radio': WithRef<RadioProps<any>, WrRadio<any>>
      'tui-radio-group': WithRef<RadioGroupProps<any>, WrRadioGroup<any>>
      'tui-collapsible-text': WithRef<CollapsibleTextProps, WrCollapsibleText>
      'tui-console': WithRef<ConsoleProps, WrConsoleLog>
      'tui-digits': WithRef<DigitsProps, WrDigits>
      'tui-dropdown': WithRef<DropdownProps<any>, WrDropdown<any, any>>
      'tui-picker': WithRef<PickerProps<any>, WrPicker<any, any>>
      'tui-font-style': WithRef<FontStyleProps, WrFontStyle>
      'tui-geometry': WithRef<GeometryProps, WrGeometry>
      'tui-header': WithRef<HeaderProps, WrHeader>
      'tui-hotkey': WithRef<HotKeyProps, WrHotKey>
      'tui-keyboard': WithRef<KeyboardProps, WrKeyboard>
      'tui-mouse': WithRef<MouseProps, WrMouse>
      'tui-h1': WithRef<HeadingProps, WrHeader>
      'tui-h2': WithRef<HeadingProps, WrHeader>
      'tui-h3': WithRef<HeadingProps, WrHeader>
      'tui-h4': WithRef<HeadingProps, WrHeader>
      'tui-h5': WithRef<HeadingProps, WrHeader>
      'tui-h6': WithRef<HeadingProps, WrHeader>
      'tui-input': WithRef<InputProps, WrInput>
      'tui-label': WithRef<Omit<LabelProps, 'children'>, WrLabel>
      'tui-legend': WithRef<LegendProps, WrLegend>
      'tui-auto-legend': WithRef<AutoLegendProps, WrAutoLegend>
      'tui-progress': WithRef<ProgressProps, WrProgress>
      'tui-separator': WithRef<SeparatorProps, WrSeparator>
      'tui-skeleton': WithRef<SkeletonProps, WrSkeleton>
      'tui-slider': WithRef<SliderProps, WrSlider>
      'tui-space': WithRef<SpaceProps, WrSpace>
      'tui-spinner': WithRef<SpinnerProps, WrSpinner>
      'tui-logo': WithRef<LogoProps, WrLogo>
      'tui-zstack': WithRef<ZStackProps, WrZStack>
      'tui-at': WithRef<AtProps, WrAt>
      'tui-list': any
      'tui-table': any
      'tui-toggle': WithRef<ToggleProps, WrToggle>
      'tui-toggle-group': WithRef<ToggleGroupProps, WrToggleGroup>

      'tui-tree': WithRef<ViewProps & AnimatedProps<WrTree<any>>, WrTree<any>>

      'tui-modal': WithRef<ModalProps, WrModal>
      'tui-pane': WithRef<PaneProps, WrPane>
      'tui-pressable': WithRef<PressableProps, WrPressable>

      // "simple" containers
      'tui-alert': WithRef<AlertProps, WrAlert>
      'tui-box': WithRef<BoxProps, WrBox>
      'tui-callout': WithRef<CalloutProps, WrCallout>
      'tui-button': WithRef<ButtonProps, WrButton>
      'tui-form': WithRef<FormProps, WrForm>
      'tui-form-submit-button': WithRef<
        FormSubmitButtonProps,
        WrFormSubmitButton
      >
      'tui-collapsible': WithRef<CollapsibleProps, WrCollapsible>

      'tui-scrollable': WithRef<ScrollableProps, WrScrollable>
      'tui-stack': WithRef<StackProps, WrStack>
      'tui-style': WithRef<StyleProps, TextStyle>
      'tui-text': WithRef<TextProps, TextProvider>

      // "complex" containers
      'tui-accordion': WithRef<AccordionProps, WrAccordion>
      'tui-accordion-section': WithRef<
        AccordionSectionProps,
        InstanceType<typeof WrAccordion.Section>
      >
      'tui-drawer': WithRef<DrawerProps, WrDrawer>
      'tui-desktop': WithRef<DesktopProps, WrDesktop>
      'tui-window': WithRef<Omit<WindowProps, 'titleBar'>, WrWindow>
      'tui-window-title-bar': WithRef<WindowTitleBarProps, WrWindowTitleBar>

      'tui-grid': WithRef<GridProps, WrGrid>
      'tui-grid-row': WithRef<GridRowProps, InstanceType<typeof WrGrid.Row>>
      'tui-grid-columns': WithRef<GridColumnsProps, GridColumnsElement>
      'tui-grid-column': WithRef<GridColumnProps, GridColumnElement>
      'tui-page': WithRef<PageProps, WrPage>
      'tui-page-section': WithRef<
        PageSectionProps,
        InstanceType<typeof WrPage.Section>
      >
      'tui-tabs': WithRef<TabsProps, WrTabs>
      'tui-tabs-section': WithRef<
        TabsSectionProps,
        InstanceType<typeof WrTabs.Section>
      >
    }
  }
}

////
/// Views
//

type AlignDirectionProps = Omit<AlignProps, 'direction'>
type AlignDirectionComponent = React.ForwardRefExoticComponent<
  AlignDirectionProps & React.RefAttributes<WrAlign>
>
interface Align {
  (reactProps: AlignProps): JSX.Element
  down: AlignDirectionComponent
  up: AlignDirectionComponent
  left: AlignDirectionComponent
  right: AlignDirectionComponent
  column: AlignDirectionComponent
  Row: (props: AlignRowProps) => JSX.Element
  Column: (props: AlignRowProps) => JSX.Element
}
export const Align: Align = forwardRef<WrAlign, AlignProps>(function Align(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-align ref={ref} {...props}>
      {children}
    </tui-align>
  )
}) as unknown as Align
Align.down = forwardRef<WrAlign, AlignDirectionProps>(function AlignDown(
  {children, ...props},
  ref,
) {
  return (
    <tui-align ref={ref} direction="down" {...props}>
      {children}
    </tui-align>
  )
})
Align.up = forwardRef<WrAlign, AlignDirectionProps>(function AlignUp(
  {children, ...props},
  ref,
) {
  return (
    <tui-align ref={ref} direction="up" {...props}>
      {children}
    </tui-align>
  )
})
Align.right = forwardRef<WrAlign, AlignDirectionProps>(function AlignRight(
  {children, ...props},
  ref,
) {
  return (
    <tui-align ref={ref} direction="right" {...props}>
      {children}
    </tui-align>
  )
})
Align.left = forwardRef<WrAlign, AlignDirectionProps>(function AlignLeft(
  {children, ...props},
  ref,
) {
  return (
    <tui-align ref={ref} direction="left" {...props}>
      {children}
    </tui-align>
  )
})
Align.column = Align.right
Align.Row = function AlignRow({
  children,
  ...props
}: AlignRowProps): JSX.Element {
  return <tui-align-row {...props}>{children}</tui-align-row>
}
Align.Column = Align.Row

export function Br(): JSX.Element {
  return <tui-br />
}

export const Badge = forwardRef<WrBadge, BadgeProps>(
  function Badge(reactProps, ref): JSX.Element {
    return <tui-badge ref={ref} {...reactProps} />
  },
)
type BarChartComponent = <T = unknown>(
  props: BarChartProps<T> & React.RefAttributes<WrBarChart<T>>,
) => JSX.Element
export const BarChart = forwardRef<WrBarChart<any>, BarChartProps<any>>(
  function BarChart(reactProps, ref): JSX.Element {
    return <tui-bar-chart ref={ref} {...reactProps} />
  },
) as BarChartComponent

type LineChartComponent = <T = unknown>(
  props: LineChartProps<T> & React.RefAttributes<WrLineChart<T>>,
) => JSX.Element
export const LineChart = forwardRef<WrLineChart<any>, LineChartProps<any>>(
  function LineChart(reactProps, ref): JSX.Element {
    return <tui-line-chart ref={ref} {...reactProps} />
  },
) as LineChartComponent

export const Log = forwardRef<WrLog, LogProps>(
  function Log(reactProps, ref): JSX.Element {
    return <tui-log ref={ref} {...reactProps} />
  },
)

export const Plot = forwardRef<WrPlot, PlotProps>(function Plot(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-plot ref={ref} {...props}>
      {children}
    </tui-plot>
  )
})

export const TrackMouse = forwardRef<WrTrackMouse, TrackMouseProps>(
  function TrackMouse({children, child, ...props}, ref): JSX.Element {
    return (
      <tui-track-mouse ref={ref} {...props}>
        {child}
        {children}
      </tui-track-mouse>
    )
  },
)

export const Breadcrumb = forwardRef<WrBreadcrumb, BreadcrumbProps>(
  function Breadcrumb(reactProps, ref): JSX.Element {
    return <tui-breadcrumb ref={ref} {...reactProps} />
  },
)

export const Calendar = forwardRef<WrCalendar, CalendarProps>(
  function Calendar(reactProps, ref): JSX.Element {
    return <tui-calendar ref={ref} {...reactProps} />
  },
)

export const Canvas = forwardRef<WrCanvas, CanvasProps>(
  function Canvas(reactProps, ref): JSX.Element {
    return <tui-canvas ref={ref} {...reactProps} />
  },
)

export const Checkbox = forwardRef<WrCheckbox, CheckboxProps>(
  function Checkbox(reactProps, ref): JSX.Element {
    return <tui-checkbox ref={ref} {...reactProps} />
  },
)
type RadioComponent = <T = unknown>(
  props: RadioProps<T> & React.RefAttributes<WrRadio<T>>,
) => JSX.Element
export const Radio = forwardRef<WrRadio<any>, RadioProps<any>>(
  function Radio(reactProps, ref): JSX.Element {
    return <tui-radio ref={ref} {...reactProps} />
  },
) as RadioComponent
export const Toggle = forwardRef<WrToggle, ToggleProps>(
  function Toggle(reactProps, ref): JSX.Element {
    return <tui-toggle ref={ref} {...reactProps} />
  },
)
export const CollapsibleText = forwardRef<
  WrCollapsibleText,
  CollapsibleTextProps
>(function CollapsibleText(reactProps, ref): JSX.Element {
  return <tui-collapsible-text ref={ref} {...reactProps} />
})
export const ConsoleLog = forwardRef<WrConsoleLog, ConsoleProps>(
  function ConsoleLog(reactProps, ref): JSX.Element {
    return <tui-console ref={ref} {...reactProps} />
  },
)
export const Digits = forwardRef<WrDigits, DigitsProps>(
  function Digits(reactProps, ref): JSX.Element {
    return <tui-digits ref={ref} {...reactProps} />
  },
)
export function Dropdown<T>(reactProps: DropdownProps<T>): JSX.Element {
  return <tui-dropdown {...(reactProps as DropdownProps<any>)} />
}
export function Picker<T>(reactProps: PickerProps<T>): JSX.Element {
  return <tui-picker {...(reactProps as PickerProps<any>)} />
}
export const FontStyle = forwardRef<WrFontStyle, FontStyleProps>(
  function FontStyle(reactProps, ref): JSX.Element {
    return <tui-font-style ref={ref} {...reactProps} />
  },
)
export const HotKey = forwardRef<WrHotKey, HotKeyProps>(
  function HotKey(reactProps, ref): JSX.Element {
    return <tui-hotkey ref={ref} {...reactProps} />
  },
)
export const Keyboard = forwardRef<WrKeyboard, KeyboardProps>(function Keyboard(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-keyboard ref={ref} {...props}>
      {children}
    </tui-keyboard>
  )
})
export const Mouse = forwardRef<WrMouse, MouseProps>(function Mouse(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-mouse ref={ref} {...props}>
      {children}
    </tui-mouse>
  )
})
export const Header = forwardRef<WrHeader, HeaderProps>(function Header(
  {children, text, ...props},
  ref,
): JSX.Element {
  return <tui-header ref={ref} {...props} text={children ?? text ?? ''} />
})
export const H1 = forwardRef<WrHeader, HeadingProps>(function H1(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h1 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const H2 = forwardRef<WrHeader, HeadingProps>(function H2(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h2 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const H3 = forwardRef<WrHeader, HeadingProps>(function H3(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h3 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const H4 = forwardRef<WrHeader, HeadingProps>(function H4(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h4 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const H5 = forwardRef<WrHeader, HeadingProps>(function H5(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h5 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const H6 = forwardRef<WrHeader, HeadingProps>(function H6(
  {children, ...reactProps},
  ref,
): JSX.Element {
  return <tui-h6 ref={ref} text={children ?? reactProps.text} {...reactProps} />
})
export const Input = forwardRef<WrInput, InputProps>(
  function Input(reactProps, ref): JSX.Element {
    return <tui-input ref={ref} {...reactProps} />
  },
)
/**
 * Text for a form input: `<Label for="email">Email</Label>`. It is drawn in red
 * italics when the input named by `for` has errors.
 */
export const Label = forwardRef<WrLabel, LabelProps>(function Label(
  {children, text, ...props},
  ref,
): JSX.Element {
  return <tui-label ref={ref} {...props} text={children ?? text ?? ''} />
})
export const Legend = forwardRef<WrLegend, LegendProps>(
  function Legend(reactProps, ref): JSX.Element {
    return <tui-legend ref={ref} {...reactProps} />
  },
)
export const AutoLegend = forwardRef<WrAutoLegend, AutoLegendProps>(
  function AutoLegend(reactProps, ref): JSX.Element {
    return <tui-auto-legend ref={ref} {...reactProps} />
  },
)
export const Progress = forwardRef<WrProgress, ProgressProps>(
  function Progress(reactProps, ref): JSX.Element {
    return <tui-progress ref={ref} {...reactProps} />
  },
)

type SeparatorDirectionProps = Omit<SeparatorProps, 'direction'>
interface Separator {
  (reactProps: SeparatorProps): JSX.Element
  horizontal: React.ForwardRefExoticComponent<
    SeparatorDirectionProps & React.RefAttributes<WrSeparator>
  >
  vertical: React.ForwardRefExoticComponent<
    SeparatorDirectionProps & React.RefAttributes<WrSeparator>
  >
}
export const Separator: Separator = forwardRef<WrSeparator, SeparatorProps>(
  function Separator(reactProps, ref): JSX.Element {
    return <tui-separator ref={ref} {...reactProps} />
  },
) as unknown as Separator
Separator.horizontal = forwardRef<WrSeparator, SeparatorDirectionProps>(
  function SeparatorHorizontal(reactProps, ref) {
    return <tui-separator ref={ref} direction="horizontal" {...reactProps} />
  },
)
Separator.vertical = forwardRef<WrSeparator, SeparatorDirectionProps>(
  function SeparatorVertical(reactProps, ref) {
    return <tui-separator ref={ref} direction="vertical" {...reactProps} />
  },
)

type SliderDirectionProps = Omit<SliderProps, 'direction'>
interface Slider {
  (reactProps: SliderProps): JSX.Element
  horizontal: React.ForwardRefExoticComponent<
    SliderDirectionProps & React.RefAttributes<WrSlider>
  >
  vertical: React.ForwardRefExoticComponent<
    SliderDirectionProps & React.RefAttributes<WrSlider>
  >
}
export const Slider: Slider = forwardRef<WrSlider, SliderProps>(
  function Slider(reactProps, ref): JSX.Element {
    return <tui-slider ref={ref} {...reactProps} />
  },
) as unknown as Slider
Slider.horizontal = forwardRef<WrSlider, SliderDirectionProps>(
  function SliderHorizontal(reactProps, ref) {
    return <tui-slider ref={ref} direction="horizontal" {...reactProps} />
  },
)
Slider.vertical = forwardRef<WrSlider, SliderDirectionProps>(
  function SliderVertical(reactProps, ref) {
    return <tui-slider ref={ref} direction="vertical" {...reactProps} />
  },
)

export const Skeleton = forwardRef<WrSkeleton, SkeletonProps>(
  function Skeleton(reactProps, ref): JSX.Element {
    return <tui-skeleton ref={ref} {...reactProps} />
  },
)
export const Space = forwardRef<WrSpace, SpaceProps>(
  function Space(reactProps, ref): JSX.Element {
    return <tui-space ref={ref} {...reactProps} />
  },
)
export const Spinner = forwardRef<WrSpinner, SpinnerProps>(
  function Spinner(reactProps, ref): JSX.Element {
    return <tui-spinner ref={ref} {...reactProps} />
  },
)
export const Logo = forwardRef<WrLogo, LogoProps>(
  function Logo(reactProps, ref): JSX.Element {
    return <tui-logo ref={ref} {...reactProps} />
  },
)
/**
 * Creates an alignment point that keeps its identity for the lifetime of the
 * component. Pass it to an `<Alignment point={point} />` to publish it, and use
 * its coordinates in `<Placement>` edges:
 *
 * ```tsx
 * const cards = useAlignment('cards')
 * <AlignmentScope>
 *   <Placement left={0} right={cards.left.minus(1)}>...</Placement>
 *   <At.topRight>
 *     <Stack.down>
 *       <Alignment point={cards} />
 *       ...
 *     </Stack.down>
 *   </At.topRight>
 * </AlignmentScope>
 * ```
 */
export function useAlignment(name?: string): AlignmentPoint {
  const [point] = useState(() => createAlignment(name))
  return point
}

/**
 * A zero-sized marker that publishes an alignment point, see `useAlignment`.
 */
export const Alignment = forwardRef<WrAlignment, AlignmentProps>(
  function Alignment(reactProps, ref): JSX.Element {
    return <tui-alignment ref={ref} {...reactProps} />
  },
)

/**
 * Resolves alignment points, and lays out its `<Placement>` children relative
 * to them. Children are layered, like `<ZStack>`.
 */
export const AlignmentScope = forwardRef<WrAlignmentScope, AlignmentScopeProps>(
  function AlignmentScope({children, ...props}, ref): JSX.Element {
    return (
      <tui-alignment-scope ref={ref} {...props}>
        {children}
      </tui-alignment-scope>
    )
  },
)

/**
 * Positions its children using edge coordinates, which can be alignment points
 * (`right={point.left.minus(1)}`). Must be a direct child of `<AlignmentScope>`.
 */
export const Placement = forwardRef<WrPlacement, PlacementProps>(
  function Placement({children, ...props}, ref): JSX.Element {
    return (
      <tui-placement ref={ref} {...props}>
        {children}
      </tui-placement>
    )
  },
)

export const ZStack = forwardRef<WrZStack, ZStackProps>(
  function ZStack(reactProps, ref): JSX.Element {
    return <tui-zstack ref={ref} {...reactProps} />
  },
)

type AtLocationProps = Omit<AtProps, 'location'>
type AtLocationComponent = React.ForwardRefExoticComponent<
  AtLocationProps & React.RefAttributes<WrAt>
>
interface At {
  (reactProps: AtProps): JSX.Element
  topLeft: AtLocationComponent
  topCenter: AtLocationComponent
  topRight: AtLocationComponent
  left: AtLocationComponent
  center: AtLocationComponent
  right: AtLocationComponent
  bottomLeft: AtLocationComponent
  bottomCenter: AtLocationComponent
  bottomRight: AtLocationComponent
}
export const At: At = forwardRef<WrAt, AtProps>(function At(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} {...props}>
      {children}
    </tui-at>
  )
}) as unknown as At
At.topLeft = forwardRef<WrAt, AtLocationProps>(function AtTopLeft(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="top-left" {...props}>
      {children}
    </tui-at>
  )
})
At.topCenter = forwardRef<WrAt, AtLocationProps>(function AtTopCenter(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="top-center" {...props}>
      {children}
    </tui-at>
  )
})
At.topRight = forwardRef<WrAt, AtLocationProps>(function AtTopRight(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="top-right" {...props}>
      {children}
    </tui-at>
  )
})
At.left = forwardRef<WrAt, AtLocationProps>(function AtLeft(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="left" {...props}>
      {children}
    </tui-at>
  )
})
At.center = forwardRef<WrAt, AtLocationProps>(function AtCenter(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="center" {...props}>
      {children}
    </tui-at>
  )
})
At.right = forwardRef<WrAt, AtLocationProps>(function AtRight(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="right" {...props}>
      {children}
    </tui-at>
  )
})
At.bottomLeft = forwardRef<WrAt, AtLocationProps>(function AtBottomLeft(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="bottom-left" {...props}>
      {children}
    </tui-at>
  )
})
At.bottomCenter = forwardRef<WrAt, AtLocationProps>(function AtBottomCenter(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="bottom-center" {...props}>
      {children}
    </tui-at>
  )
})
At.bottomRight = forwardRef<WrAt, AtLocationProps>(function AtBottomRight(
  {children, ...props},
  ref,
) {
  return (
    <tui-at ref={ref} location="bottom-right" {...props}>
      {children}
    </tui-at>
  )
})

export const ToggleGroup = forwardRef<WrToggleGroup, ToggleGroupProps>(
  function ToggleGroup(reactProps, ref): JSX.Element {
    return <tui-toggle-group ref={ref} {...reactProps} />
  },
)

export interface TreeProps<T> extends ViewProps, AnimatedProps<WrStack> {
  data: T[]
  render: (datum: T) => React.ReactNode
  getChildren?: (datum: T) => T[] | undefined
  title: React.ReactNode | string
}

interface AncestorInfo {
  isLast: boolean
}

function TreeItems<T>({
  items,
  render,
  getChildren,
  expanded,
  toggle,
  prefix,
  ancestors,
}: {
  items: T[]
  render: (datum: T) => React.ReactNode
  getChildren?: (datum: T) => T[] | undefined
  expanded: Set<string>
  toggle: (path: string) => void
  prefix: string
  ancestors: AncestorInfo[]
}): JSX.Element {
  return (
    <>
      {items.map((item, index) => {
        const path = `${prefix}.${index}`
        const children = getChildren?.(item)
        const hasChildren = children != null && children.length > 0
        const isExpanded = expanded.has(path)
        const isLast = index === items.length - 1

        let line = ''
        for (const ancestor of ancestors) {
          line += ancestor.isLast ? '    ' : TREE_VLINE
        }

        if (hasChildren) {
          line += isLast ? TREE_LAST_BRANCH : TREE_BRANCH
          line += isExpanded ? TREE_EXPANDED : TREE_COLLAPSED
        } else {
          line += isLast ? TREE_LAST_LEAF : TREE_LEAF
        }

        return (
          <React.Fragment key={path}>
            <tui-mouse
              mouse="mouse.button.left"
              onMouse={event => {
                if (hasChildren && isMouseClicked(event)) {
                  toggle(path)
                }
              }}
            >
              <tui-stack direction="right">
                <tui-text>{line}</tui-text>
                {render(item)}
              </tui-stack>
            </tui-mouse>
            {isExpanded && hasChildren && children && (
              <TreeItems
                items={children}
                render={render}
                getChildren={getChildren}
                expanded={expanded}
                toggle={toggle}
                prefix={path}
                ancestors={[...ancestors, {isLast}]}
              />
            )}
          </React.Fragment>
        )
      })}
    </>
  )
}

const TREE_VLINE = '│   '
const TREE_BRANCH = '├'
const TREE_LAST_BRANCH = '└'
const TREE_LEAF = '├──╴'
const TREE_LAST_LEAF = '└──╴'
const TREE_COLLAPSED = '─╴▹'
const TREE_EXPANDED = '─╴▿'

export function Tree<T>(reactProps: TreeProps<T>): JSX.Element {
  const {title, data, render, getChildren, ...viewProps} = reactProps
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = useCallback((path: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }, [])

  return (
    <tui-stack direction="down" {...viewProps}>
      {typeof title === 'string' ? <tui-text>{title}</tui-text> : title}
      <TreeItems
        items={data}
        render={render}
        getChildren={getChildren}
        expanded={expanded}
        toggle={toggle}
        prefix=""
        ancestors={[]}
      />
    </tui-stack>
  )
}

export const Modal = forwardRef<WrModal, ModalProps>(function Modal(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-modal ref={ref} {...props}>
      {children}
    </tui-modal>
  )
})

////
/// "Simple" containers
//

type RadioGroupComponent = <T = unknown>(
  props: RadioGroupProps<T> & React.RefAttributes<WrRadioGroup<T>>,
) => JSX.Element
export const RadioGroup = forwardRef<WrRadioGroup<any>, RadioGroupProps<any>>(
  function RadioGroup({children, ...props}, ref): JSX.Element {
    return (
      <tui-radio-group ref={ref} {...props}>
        {children}
      </tui-radio-group>
    )
  },
) as RadioGroupComponent

export function Alert({
  children,
  ...props
}: AlertProps & {children?: React.ReactNode}): JSX.Element {
  return <tui-alert {...props}>{children}</tui-alert>
}

export const Callout = forwardRef<WrCallout, CalloutProps>(function Callout(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-callout ref={ref} {...props}>
      {children}
    </tui-callout>
  )
})

export const Box = forwardRef<WrBox, BoxProps>(function Box(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-box ref={ref} {...props}>
      {children}
    </tui-box>
  )
})
export const Button = forwardRef<WrButton, ButtonProps>(function Button(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-button ref={ref} {...props}>
      {children}
    </tui-button>
  )
})
export const Form = forwardRef<WrForm, FormProps>(function Form(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-form ref={ref} {...props}>
      {children}
    </tui-form>
  )
})
export const FormSubmitButton = forwardRef<
  WrFormSubmitButton,
  FormSubmitButtonProps
>(function FormSubmitButton({children, ...props}, ref): JSX.Element {
  return (
    <tui-form-submit-button ref={ref} {...props}>
      {children}
    </tui-form-submit-button>
  )
})
export const Pressable = forwardRef<WrPressable, PressableProps>(
  function Pressable({children, ...props}, ref): JSX.Element {
    return (
      <tui-pressable ref={ref} {...props}>
        {children}
      </tui-pressable>
    )
  },
)
export const Collapsible = forwardRef<WrCollapsible, CollapsibleProps>(
  function Collapsible({collapsed, expanded, ...props}, ref): JSX.Element {
    return (
      <tui-collapsible ref={ref} {...props}>
        {collapsed}
        {expanded}
      </tui-collapsible>
    )
  },
)

type StackDirectionProps = Omit<StackProps, 'direction'>
type StackDirectionComponent = React.ForwardRefExoticComponent<
  StackDirectionProps & React.RefAttributes<WrStack>
>
interface Stack {
  (reactProps: StackProps): JSX.Element
  down: StackDirectionComponent
  up: StackDirectionComponent
  left: StackDirectionComponent
  right: StackDirectionComponent
}
export const Stack: Stack = forwardRef<WrStack, StackProps>(function Stack(
  {children, ...props},
  ref,
) {
  return (
    <tui-stack ref={ref} {...props}>
      {children}
    </tui-stack>
  )
}) as unknown as Stack
Stack.down = forwardRef<WrStack, StackDirectionProps>(function StackDown(
  {children, ...props},
  ref,
) {
  return (
    <tui-stack ref={ref} direction="down" {...props}>
      {children}
    </tui-stack>
  )
})
Stack.up = forwardRef<WrStack, StackDirectionProps>(function StackUp(
  {children, ...props},
  ref,
) {
  return (
    <tui-stack ref={ref} direction="up" {...props}>
      {children}
    </tui-stack>
  )
})
Stack.right = forwardRef<WrStack, StackDirectionProps>(function StackRight(
  {children, ...props},
  ref,
) {
  return (
    <tui-stack ref={ref} direction="right" {...props}>
      {children}
    </tui-stack>
  )
})
Stack.left = forwardRef<WrStack, StackDirectionProps>(function StackLeft(
  {children, ...props},
  ref,
) {
  return (
    <tui-stack ref={ref} direction="left" {...props}>
      {children}
    </tui-stack>
  )
})
export const Geometry = forwardRef<WrGeometry, GeometryProps>(function Geometry(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-geometry ref={ref} {...props}>
      {children}
    </tui-geometry>
  )
})
type ScrollableDirectionProps = Omit<ScrollableProps, 'direction'>
type ScrollableDirectionComponent = React.ForwardRefExoticComponent<
  ScrollableDirectionProps & React.RefAttributes<WrScrollable>
>
interface Scrollable {
  (reactProps: ScrollableProps): JSX.Element
  down: ScrollableDirectionComponent
  up: ScrollableDirectionComponent
  left: ScrollableDirectionComponent
  right: ScrollableDirectionComponent
}
export const Scrollable: Scrollable = forwardRef<WrScrollable, ScrollableProps>(
  function Scrollable({children, ...props}, ref): JSX.Element {
    return (
      <tui-scrollable ref={ref} {...props}>
        {children}
      </tui-scrollable>
    )
  },
) as unknown as Scrollable
Scrollable.down = forwardRef<WrScrollable, ScrollableDirectionProps>(
  function ScrollableDown({children, ...props}, ref) {
    return (
      <tui-scrollable ref={ref} direction="down" {...props}>
        {children}
      </tui-scrollable>
    )
  },
)
Scrollable.up = forwardRef<WrScrollable, ScrollableDirectionProps>(
  function ScrollableUp({children, ...props}, ref) {
    return (
      <tui-scrollable ref={ref} direction="up" {...props}>
        {children}
      </tui-scrollable>
    )
  },
)
Scrollable.right = forwardRef<WrScrollable, ScrollableDirectionProps>(
  function ScrollableRight({children, ...props}, ref) {
    return (
      <tui-scrollable ref={ref} direction="right" {...props}>
        {children}
      </tui-scrollable>
    )
  },
)
Scrollable.left = forwardRef<WrScrollable, ScrollableDirectionProps>(
  function ScrollableLeft({children, ...props}, ref) {
    return (
      <tui-scrollable ref={ref} direction="left" {...props}>
        {children}
      </tui-scrollable>
    )
  },
)
/**
 * <Style /> is similar to <Text/> but only allows inline styles (bold, etc).
 * Does not support align or wrap (block styles). Does not support 'font', because
 * font is not encodable via SGR codes (and that's how I'm styling and
 * concatenating the text nodes).
 */
export const Style = forwardRef<TextStyle, StyleProps>(
  function Style(reactProps, ref): JSX.Element {
    return <tui-style ref={ref} {...reactProps} />
  },
)
/**
 * <Text /> is a container that sets the text properties of child TextLiterals
 * (font, style) and TextContainers (wrap, alignment)
 */
export const Text = forwardRef<TextProvider, TextProps>(
  function Text(reactProps, ref): JSX.Element {
    return <tui-text ref={ref} {...reactProps} />
  },
)

////
/// Virtualized components
//

export interface ReactListProps<TData>
  extends ViewProps, AnimatedProps<WrScrollableList<any>> {
  data: TData[]
  renderItem: (item: TData, index: number) => React.ReactNode
  /**
   * Filter function that determines which items are visible.
   * Return `true` to keep the item, `false` to hide it.
   * Cached views are preserved when the filter changes (only cleared when `data` changes).
   */
  filter?: (item: TData) => boolean
  /**
   * Height of each row. Default: 1.
   */
  rowHeight?: number
  selectedIndex?: number
  /**
   * Fired when the user presses Enter on a row, or clicks a data row.
   */
  onSelect?: (item: TData, index: number) => void
  /**
   * Fired when the highlighted row changes (keyboard navigation or click).
   */
  onHighlight?: (item: TData, index: number) => void
  /**
   * Enable multi-selection (space bar or click to toggle). Default: false.
   */
  isSelectable?: boolean
  /**
   * Show a checkbox column ([ ]/[✕]) for multi-selection. Implies isSelectable. Default: false.
   */
  showSelected?: boolean
  /**
   * Notification fired when the set of selected items changes.
   */
  onSelectionChange?: (selectedItems: Set<TData>) => void
}

/**
 * Lets users browse and select items in a scrolling list, with custom JSX
 * content for each item. Use it when a list needs richer entries than plain text.
 *
 * `renderItem` defines each entry's content; `filter` limits which items appear.
 * Supports keyboard and mouse navigation, with selection highlighting.
 *
 * ```tsx
 * <ScrollableList
 *   data={items}
 *   renderItem={(item, index) => <Text>{item.name}</Text>}
 *   onSelect={(item) => console.info('Selected:', item)}
 * />
 * ```
 */
export function ScrollableList<TData>(
  reactProps: ReactListProps<TData>,
): JSX.Element {
  const {data, renderItem, filter, ...props} = reactProps

  const filteredData = useMemo(
    () => (filter ? data.filter(filter) : data),
    [data, filter],
  )

  // The React List omits renderItem from the core props. Instead, it renders
  // data items as React children. The core List detects the missing renderItem
  // and renders its Container children by index, which the reconciler manages.
  return (
    <tui-list data={filteredData} {...props}>
      {filteredData.map((item, index) => (
        <React.Fragment key={index}>{renderItem(item, index)}</React.Fragment>
      ))}
    </tui-list>
  )
}

export interface ReactTableProps<TData>
  extends ViewProps, AnimatedProps<WrTable<any>> {
  data: TData[]
  columns: Column<TData>[]
  renderItem?: (item: TData, index: number) => React.ReactNode
  format?: (key: string, row: TData) => string
  selectedIndex?: number
  onSelect?: (row: TData, index: number) => void
  /** Notification fired after the Table's internal sort state changes. */
  onSort?: (key: string, direction: SortDirection) => void
  /** Initial sort column key. Must match a column with `sortable: true`. */
  sortKey?: string
  /** Initial sort direction. Default: 'asc'. */
  sortDirection?: SortDirection
  /** Show a row number column (right-aligned, header '#'). Default: false. */
  showRowNumbers?: boolean
  /** Enable multi-selection (space bar or click to toggle). Default: false. */
  isSelectable?: boolean
  /** Show a checkbox column ([ ]/[⨉]) for multi-selection. Implies isSelectable. Default: false. */
  showSelected?: boolean
  /** Notification fired when the set of selected items changes. */
  onSelectionChange?: (selectedItems: Set<TData>) => void
}

/**
 * Organizes records into named columns so users can compare, sort, and select
 * rows. Use `format` for text cells or `renderItem` for custom JSX rows.
 * Custom rows are virtualized to keep large datasets responsive.
 */
export function Table<TData>(reactProps: ReactTableProps<TData>): JSX.Element {
  const {data, columns, renderItem, format, ...props} = reactProps

  if (!renderItem) {
    // Simple mode: core Table handles everything via format callback
    return (
      <tui-table
        data={data}
        columns={columns}
        format={format ?? (() => '')}
        {...props}
      />
    )
  }

  // Virtualized mode: React renders only visible rows.
  // Geometry measures available space so we can pass the visible slice through
  // the reconciler while the core Table renders the header/chrome and handles
  // row highlighting.
  const [bodyHeight, setBodyHeight] = useState(20)

  const handleLayout = useCallback((size: {width: number; height: number}) => {
    // Table uses 2 rows for header + separator.
    setBodyHeight(Math.max(0, size.height - 2))
  }, [])

  const selectedIndex = props.selectedIndex ?? 0
  const scrollOffset = useMemo(() => {
    const halfHeight = Math.floor(bodyHeight / 2)
    let offset = 0

    if (
      selectedIndex > halfHeight &&
      selectedIndex < data.length - halfHeight
    ) {
      offset = selectedIndex - halfHeight
    } else if (selectedIndex >= bodyHeight) {
      offset = selectedIndex - bodyHeight + 1
    }

    return Math.max(0, Math.min(data.length - bodyHeight, offset))
  }, [selectedIndex, bodyHeight, data.length])

  const visibleStart = scrollOffset
  const visibleEnd = Math.min(data.length, scrollOffset + bodyHeight)
  const visibleData = data.slice(visibleStart, visibleEnd)

  // Use format as a pass-through since child rows provide the row content.
  const formatFn = format ?? (() => '')

  return (
    <tui-geometry onLayout={handleLayout}>
      <tui-table
        data={data}
        columns={columns}
        format={formatFn}
        childOffset={visibleStart}
        {...props}
      >
        {visibleData.map((item, index) => (
          <React.Fragment key={visibleStart + index}>
            {renderItem(item, visibleStart + index)}
          </React.Fragment>
        ))}
      </tui-table>
    </tui-geometry>
  )
}

////
/// "Complex" containers
//

interface Accordion {
  (reactProps: AccordionProps): JSX.Element
  Section: React.ForwardRefExoticComponent<
    Omit<AccordionSectionProps, 'direction'> &
      React.RefAttributes<InstanceType<typeof WrAccordion.Section>>
  >
}
export const Accordion: Accordion = forwardRef<WrAccordion, AccordionProps>(
  function Accordion({children, ...props}, ref): JSX.Element {
    return (
      <tui-accordion ref={ref} {...props}>
        {children}
      </tui-accordion>
    )
  },
) as unknown as Accordion
Accordion.Section = forwardRef<
  InstanceType<typeof WrAccordion.Section>,
  Omit<AccordionSectionProps, 'direction'>
>(function AccordionSection({children, ...props}, ref) {
  return (
    <tui-accordion-section ref={ref} {...props}>
      {children}
    </tui-accordion-section>
  )
})

interface Grid {
  (reactProps: GridProps): JSX.Element
  Row: React.ForwardRefExoticComponent<
    GridRowProps & React.RefAttributes<InstanceType<typeof WrGrid.Row>>
  >
  Columns: React.ForwardRefExoticComponent<
    GridColumnsProps & React.RefAttributes<GridColumnsElement>
  >
  Column: React.ForwardRefExoticComponent<
    GridColumnProps & React.RefAttributes<GridColumnElement>
  >
}
/**
 * Spreadsheet-like grid with lines between cells. Use `<Grid.Row>` children;
 * each child of a row is one cell. Other children render below the grid.
 *
 * Optionally configure the columns (by position) with `<Grid.Columns>`:
 *
 *     <Grid.Columns>
 *       <Grid.Column width="shrink" />
 *       <Grid.Column align="right" width={8} />
 *     </Grid.Columns>
 */
export const Grid: Grid = forwardRef<WrGrid, GridProps>(function Grid(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-grid ref={ref} {...props}>
      {children}
    </tui-grid>
  )
}) as unknown as Grid
Grid.Columns = forwardRef<GridColumnsElement, GridColumnsProps>(
  function GridColumns({children}, ref) {
    return <tui-grid-columns ref={ref}>{children}</tui-grid-columns>
  },
)
Grid.Column = forwardRef<GridColumnElement, GridColumnProps>(
  function GridColumn(props, ref) {
    return <tui-grid-column ref={ref} {...props} />
  },
)
Grid.Row = forwardRef<InstanceType<typeof WrGrid.Row>, GridRowProps>(
  function GridRow({children, ...props}, ref) {
    return (
      <tui-grid-row ref={ref} {...props}>
        {children}
      </tui-grid-row>
    )
  },
)

interface Page {
  (reactProps: PageProps): JSX.Element
  Section: React.ForwardRefExoticComponent<
    PageSectionProps & React.RefAttributes<InstanceType<typeof WrPage.Section>>
  >
}
export const Page: Page = forwardRef<WrPage, PageProps>(function Page(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-page ref={ref} {...props}>
      {children}
    </tui-page>
  )
}) as unknown as Page
Page.Section = forwardRef<
  InstanceType<typeof WrPage.Section>,
  PageSectionProps
>(function PageSection({children, ...props}, ref) {
  return (
    <tui-page-section ref={ref} {...props}>
      {children}
    </tui-page-section>
  )
})

export const Pane = forwardRef<WrPane, PaneProps>(function Pane(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-pane ref={ref} {...props}>
      {children}
    </tui-pane>
  )
})

type DrawerLocationProps = Omit<DrawerProps, 'location'>
type DrawerLocationComponent = React.ForwardRefExoticComponent<
  DrawerLocationProps & React.RefAttributes<WrDrawer>
>
interface Drawer {
  (reactProps: DrawerProps): JSX.Element
  top: DrawerLocationComponent
  right: DrawerLocationComponent
  bottom: DrawerLocationComponent
  left: DrawerLocationComponent
}
export const Drawer: Drawer = forwardRef<WrDrawer, DrawerProps>(function Drawer(
  {children, content, drawer, ...props},
  ref,
): JSX.Element {
  return (
    <tui-drawer ref={ref} {...props}>
      {content}
      {drawer}
      {children}
    </tui-drawer>
  )
}) as unknown as Drawer
Drawer.top = forwardRef<WrDrawer, DrawerLocationProps>(function DrawerTop(
  {children, content, drawer, ...props},
  ref,
) {
  return (
    <tui-drawer ref={ref} location="top" {...props}>
      {content}
      {drawer}
      {children}
    </tui-drawer>
  )
})
Drawer.right = forwardRef<WrDrawer, DrawerLocationProps>(function DrawerRight(
  {children, content, drawer, ...props},
  ref,
) {
  return (
    <tui-drawer ref={ref} location="right" {...props}>
      {content}
      {drawer}
      {children}
    </tui-drawer>
  )
})
Drawer.bottom = forwardRef<WrDrawer, DrawerLocationProps>(function DrawerBottom(
  {children, content, drawer, ...props},
  ref,
) {
  return (
    <tui-drawer ref={ref} location="bottom" {...props}>
      {content}
      {drawer}
      {children}
    </tui-drawer>
  )
})
Drawer.left = forwardRef<WrDrawer, DrawerLocationProps>(function DrawerLeft(
  {children, content, drawer, ...props},
  ref,
) {
  return (
    <tui-drawer ref={ref} location="left" {...props}>
      {content}
      {drawer}
      {children}
    </tui-drawer>
  )
})

interface Tabs {
  (reactProps: TabsProps): JSX.Element
  Section: React.ForwardRefExoticComponent<
    Omit<TabsSectionProps, 'direction'> &
      React.RefAttributes<InstanceType<typeof WrTabs.Section>>
  >
}
export const Tabs: Tabs = forwardRef<WrTabs, TabsProps>(function Tabs(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-tabs ref={ref} {...props}>
      {children}
    </tui-tabs>
  )
}) as unknown as Tabs
Tabs.Section = forwardRef<
  InstanceType<typeof WrTabs.Section>,
  Omit<TabsSectionProps, 'direction'>
>(function TabsSection({children, ...props}, ref) {
  return (
    <tui-tabs-section ref={ref} {...props}>
      {children}
    </tui-tabs-section>
  )
})

/**
 * Manages Window children: their placement (`layout="floating"`, `"tiled"`, or
 * a custom `DesktopLayout`), z-order, and the active window.
 */
export const Desktop = forwardRef<WrDesktop, DesktopProps>(function Desktop(
  {children, ...props},
  ref,
): JSX.Element {
  return (
    <tui-desktop ref={ref} {...props}>
      {children}
    </tui-desktop>
  )
})

/**
 * A movable, resizable window. `titleBar` content is drawn in the title bar,
 * between the title and the minimize/maximize buttons.
 */
export const Window = forwardRef<WrWindow, WindowProps>(function Window(
  {children, titleBar, ...props},
  ref,
): JSX.Element {
  return (
    <tui-window ref={ref} {...props}>
      {titleBar === undefined ? null : (
        <tui-window-title-bar>{titleBar}</tui-window-title-bar>
      )}
      {children}
    </tui-window>
  )
})
