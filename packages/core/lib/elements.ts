import type {View} from './View.js'
import {Container} from './Container.js'
import {
  Accordion,
  Alert,
  Align,
  Alignment,
  AlignmentScope,
  AlignRow,
  At,
  AutoLegend,
  Badge,
  BarChart,
  Box,
  Breadcrumb,
  Button,
  Calendar,
  Callout,
  Canvas,
  Chart,
  Checkbox,
  Collapsible,
  CollapsibleText,
  ConsoleLog,
  Desktop,
  Digits,
  Drawer,
  Dropdown,
  FontStyle,
  Form,
  FormSubmitButton,
  Geometry,
  Grid,
  H1,
  H2,
  H3,
  H4,
  H5,
  H6,
  Header,
  HotKey,
  Input,
  Keyboard,
  Label,
  Legend,
  LineChart,
  Log,
  Logo,
  Modal,
  Mouse,
  Page,
  Pane,
  Picker,
  Placement,
  Plot,
  Pressable,
  Progress,
  Radio,
  RadioGroup,
  Scrollable,
  ScrollableList,
  Separator,
  Skeleton,
  Slider,
  Space,
  Spinner,
  Stack,
  Table,
  Tabs,
  Toggle,
  ToggleGroup,
  TrackMouse,
  Tree,
  Window,
  WindowTitleBar,
  ZStack,
} from './components/index.js'

/**
 * The element table shared by the reconcilers (`@teaui/react`, `@teaui/elm`):
 * element names such as `tui-button` map to core view constructors, and
 * `insertView`/`removeView` add and remove children the way every reconciler
 * must (Table rows, Plot charts, and proxying containers).
 */

export type ViewFactory = (props: any) => View

const customElements = new Map<string, ViewFactory>()

/**
 * Register a custom element type for every reconciler. External packages (e.g.
 * @teaui/subprocess) call this to add new elements.
 *
 * @example
 * registerElement('tui-subprocess', (props) => new Subprocess(props))
 */
export function registerElement(type: string, factory: ViewFactory) {
  customElements.set(type, factory)
}

export function isRegisteredElement(type: string): boolean {
  return customElements.has(type)
}

/**
 * Creates the core view for an element name, or returns `undefined` for names
 * that are not in the table (reconcilers add their own, e.g. React text).
 */
export function createView(type: string, props: any): View | undefined {
  const factory = customElements.get(type)
  if (factory) {
    return factory(props)
  }

  switch (type) {
    // views
    case 'tui-bar-chart': {
      const {data, ...options} = props as any
      return new BarChart(data, options)
    }
    case 'tui-line-chart': {
      const {data, ...options} = props as any
      return new LineChart(data, options)
    }
    case 'tui-log': {
      const {logs, ...options} = props as any
      const log = new Log(options)
      if (logs !== undefined) {
        log.setLogs(logs)
      }
      return log
    }
    case 'tui-plot':
      return new Plot(props)
    case 'tui-track-mouse':
      return new TrackMouse(props)
    case 'at':
    case 'tui-at':
      return new At(props as any)
    case 'align':
    case 'tui-align':
      return new Align(props as any)
    case 'badge':
    case 'tui-badge':
      return new Badge(props as any)
    case 'align-row':
    case 'tui-align-row':
      return new AlignRow(props as any)
    case 'alignment':
    case 'tui-alignment':
      return new Alignment(props as any)
    case 'alignment-scope':
    case 'tui-alignment-scope':
      return new AlignmentScope(props as any)
    case 'placement':
    case 'tui-placement':
      return new Placement(props as any)
    case 'breadcrumb':
    case 'tui-breadcrumb':
      return new Breadcrumb(props as any)
    case 'calendar':
    case 'tui-calendar':
      return new Calendar(props as any)
    case 'canvas':
    case 'tui-canvas':
      return new Canvas(props as any)
    case 'checkbox':
    case 'tui-checkbox':
      return new Checkbox(props as any)
    case 'radio':
    case 'tui-radio':
      return new Radio(props as any)
    case 'radio-group':
    case 'tui-radio-group':
      return new RadioGroup(props as any)
    case 'collapsible-text':
    case 'tui-collapsible-text':
      return new CollapsibleText(props as any)
    case 'console':
    case 'tui-console':
      return new ConsoleLog(props as any)
    case 'digits':
    case 'tui-digits':
      return new Digits(props as any)
    case 'dropdown':
    case 'tui-dropdown':
      return new Dropdown(props as any)
    case 'picker':
    case 'tui-picker':
      return new Picker(props as any)
    case 'font-style':
    case 'tui-font-style':
      return new FontStyle(props as any)
    case 'geometry':
    case 'tui-geometry':
      return new Geometry(props as any)
    case 'header':
    case 'tui-header':
      return new Header(props as any)
    case 'hotkey':
    case 'tui-hotkey':
      return new HotKey(props as any)
    case 'keyboard':
    case 'tui-keyboard':
      return new Keyboard(props as any)
    case 'mouse':
    case 'tui-mouse':
      return new Mouse(props as any)
    case 'h1':
    case 'tui-h1':
      return H1(((props as any).text as string) ?? '')
    case 'h2':
    case 'tui-h2':
      return H2(((props as any).text as string) ?? '')
    case 'h3':
    case 'tui-h3':
      return H3(((props as any).text as string) ?? '')
    case 'h4':
    case 'tui-h4':
      return H4(((props as any).text as string) ?? '')
    case 'h5':
    case 'tui-h5':
      return H5(((props as any).text as string) ?? '')
    case 'h6':
    case 'tui-h6':
      return H6(((props as any).text as string) ?? '')
    case 'input':
    case 'tui-input':
      return new Input(props as any)
    case 'label':
    case 'tui-label':
      return new Label(props as any)
    case 'legend':
    case 'tui-legend':
      return new Legend(props as any)
    case 'tui-auto-legend':
      return new AutoLegend(props as any)
    case 'separator':
    case 'tui-separator':
      return new Separator(props as any)
    case 'skeleton':
    case 'tui-skeleton':
      return new Skeleton(props as any)
    case 'slider':
    case 'tui-slider':
      return new Slider(props as any)
    case 'space':
    case 'tui-space':
      return new Space(props as any)
    case 'progress':
    case 'tui-progress':
      return new Progress(props as any)
    case 'spinner':
    case 'tui-spinner':
      return new Spinner(props as any)
    case 'tui-logo':
      return new Logo(props as any)
    case 'tui-zstack':
      return new ZStack(props as any)
    case 'toggle':
    case 'tui-toggle':
      return new Toggle(props as any)
    case 'toggle-group':
    case 'tui-toggle-group':
      return new ToggleGroup(props as any)

    case 'tree':
    case 'tui-tree':
      return new Tree(props as any)

    // "simple" containers
    case 'alert':
    case 'tui-alert':
      return new Alert(props as any)
    case 'box':
    case 'tui-box':
      return new Box(props as any)
    case 'callout':
    case 'tui-callout':
      return new Callout(props as any)
    case 'button':
    case 'tui-button':
      return new Button(props as any)
    case 'form':
    case 'tui-form':
      return new Form(props as any)
    case 'form-submit-button':
    case 'tui-form-submit-button':
      return new FormSubmitButton(props as any)
    case 'pressable':
    case 'tui-pressable':
      return new Pressable(props as any)
    case 'collapsible':
    case 'tui-collapsible':
      return new Collapsible(props as any)
    case 'modal':
    case 'tui-modal':
      return new Modal(props as any)
    case 'stack':
    case 'tui-stack':
      return new Stack(props as any)
    case 'scrollable':
    case 'tui-scrollable':
      return new Scrollable(props as any)
    case 'tui-list':
      return new ScrollableList(props as any)
    case 'table':
    case 'tui-table':
      return new Table(props as any)

    // "complex" containers
    case 'accordion':
    case 'tui-accordion':
      return new Accordion(props as any)
    case 'accordion-section':
    case 'tui-accordion-section':
      return new Accordion.Section(props as any)
    case 'pane':
    case 'tui-pane':
      return new Pane(props as any)
    case 'drawer':
    case 'tui-drawer':
      return new Drawer(props as any)
    case 'desktop':
    case 'tui-desktop':
      return new Desktop(props as any)
    case 'window':
    case 'tui-window':
      return new Window(props as any)
    case 'window-title-bar':
    case 'tui-window-title-bar':
      return new WindowTitleBar(props as any)
    case 'tabs':
    case 'tui-tabs':
      return new Tabs(props as any)
    case 'tabs-section':
    case 'tui-tabs-section':
      return new Tabs.Section(props as any)
    case 'grid':
    case 'tui-grid':
      return new Grid(props as any)
    case 'grid-row':
    case 'tui-grid-row':
      return new Grid.Row(props as any)
    case 'page':
    case 'tui-page':
      return new Page(props as any)
    case 'page-section':
    case 'tui-page-section':
      return new Page.Section(props as any)

    default:
      return undefined
  }
}

/**
 * Applies new props to a view created by `createView`. Most views accept
 * `update(props)`, Log needs its lines assigned separately.
 */
export function updateView(view: View, type: string, props: any) {
  if ((type === 'tui-log' || type === 'log') && view instanceof Log) {
    const {logs, ...viewProps} = props
    if ('logs' in props) {
      view.setLogs(logs ?? [])
    }
    view.update(viewProps)
  } else {
    view.update(props)
  }
}

export type ChildHost = Container | Table<any> | Plot

/**
 * Most views that accept children are Containers. Table manages rows, while
 * Plot is a View with its own chart-only add/remove API.
 */
export function acceptsChildren(parent: View | undefined): parent is ChildHost {
  return (
    parent instanceof Container ||
    parent instanceof Table ||
    parent instanceof Plot
  )
}

export function assertAcceptsChildren(
  parent: View,
): asserts parent is ChildHost {
  if (!acceptsChildren(parent)) {
    throw new Error(`${parent.constructor.name} does not accept children`)
  }
}

export function managedChildren(parent: ChildHost): readonly View[] {
  return parent instanceof Plot ? parent.charts : parent.children
}

export function addManagedChild(parent: ChildHost, child: View, at?: number) {
  if (parent instanceof Plot) {
    assertChart(child)
    parent.add(child, at)
  } else if (parent instanceof Table) {
    parent.addRow(child, at)
  } else {
    parent.add(child, at)
  }
}

export function removeManagedChild(parent: ChildHost, child: View) {
  if (parent instanceof Plot) {
    assertChart(child)
    parent.remove(child)
  } else if (parent instanceof Table) {
    parent.removeRow(child)
  } else {
    parent.removeChild(child)
  }
}

/**
 * Adds `child` to `parent` before `before` (or at the end), moving it if it is
 * already a child.
 */
export function insertView(parent: ChildHost, child: View, before?: View) {
  assertAcceptsChildren(parent)
  if (parent instanceof Plot) {
    assertChart(child)
  }

  let index: number | undefined = before
    ? managedChildren(parent).indexOf(before)
    : -1
  if (index === -1) {
    index = undefined
  } else {
    // Adding a child removes its old slot before inserting it. Plot does not
    // set child.parent, so use its chart list to detect keyed moves too.
    const oldIndex = managedChildren(parent).indexOf(child)
    if (oldIndex !== -1 && oldIndex < index) {
      index -= 1
    }
  }

  addManagedChild(parent, child, index)
}

/**
 * Removes `child` from `parent`. Calls the logical parent's implementation
 * even when it differs from child.parent: proxy containers override
 * removeChild() to forward to their internal child container.
 */
export function removeView(parent: ChildHost, child: View) {
  assertAcceptsChildren(parent)
  removeManagedChild(parent, child)
}

function assertChart(child: View): asserts child is Chart<any> {
  if (!(child instanceof Chart)) {
    throw new Error('Plot only accepts Chart children')
  }
}
