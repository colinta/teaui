import React from 'react'
import type {ReactNode} from 'react'
import ReactReconciler from 'react-reconciler'
import {DefaultEventPriority} from 'react-reconciler/constants.js'
import {
  Accordion,
  Align,
  AlignRow,
  Alignment,
  AlignmentScope,
  At,
  Alert,
  Badge,
  BarChart,
  Chart,
  Box,
  Breadcrumb,
  Button,
  Pressable,
  Callout,
  Calendar,
  Canvas,
  Checkbox,
  Radio,
  RadioGroup,
  Collapsible,
  CollapsibleText,
  ConsoleLog,
  Container,
  Digits,
  Drawer,
  Dropdown,
  FontStyle,
  Form,
  FormSubmitButton,
  Geometry,
  Grid,
  Header,
  H1,
  HotKey,
  Modal,
  Keyboard,
  Mouse,
  Pane,
  Picker,
  H2,
  H3,
  H4,
  H5,
  H6,
  Input,
  Label,
  Legend,
  LineChart,
  Log,
  AutoLegend,
  Progress,
  Plot,
  Screen,
  type ScreenOptions,
  Scrollable,
  Separator,
  Skeleton,
  Slider,
  Space,
  Spinner,
  Logo,
  Page,
  Placement,
  ZStack,
  Stack,
  ScrollableList,
  Table,
  Tabs,
  Toggle,
  ToggleGroup,
  Tree,
  TrackMouse,
  View,
  Root,
  Desktop,
  Window,
  WindowTitleBar,
  type Animation,
} from '@teaui/core'
import {
  TextBatch,
  TextContainer,
  TextLiteral,
  TextProvider,
  TextStyle,
} from './components/TextReact.js'
import {GridColumnElement, GridColumnsElement} from './components/GridReact.js'

import {isSame} from './isSame.js'
import type {BarChartProps, LineChartProps, LogProps} from './components.js'

type Props = {}
type AnimationsProp =
  | Animation<any>
  | readonly Animation<any>[]
  | null
  | undefined

function animationValues(value: AnimationsProp): readonly Animation<any>[] {
  if (value == null) {
    return []
  }
  return Array.isArray(value) ? value : [value as Animation<any>]
}

function sameAnimations(lhs: AnimationsProp, rhs: AnimationsProp): boolean {
  const left = animationValues(lhs)
  const right = animationValues(rhs)
  return (
    left.length === right.length &&
    left.every((animation, index) => animation === right[index])
  )
}

interface HostContext {
  screen: Screen
  root: Root
}

type ViewFactory = (props: any) => any
const customElements = new Map<string, ViewFactory>()

/**
 * Register a custom element type for the React reconciler.
 * External packages (e.g. @teaui/subprocess) can call this to add new JSX elements.
 *
 * @example
 * registerElement('tui-subprocess', (props) => new Subprocess(props))
 */
export function registerElement(type: string, factory: ViewFactory) {
  customElements.set(type, factory)
}

function createInstance(type: string, props: Props): any {
  const factory = customElements.get(type)
  if (factory) {
    return factory(props)
  }

  switch (type) {
    // views
    case 'tui-bar-chart': {
      const {data, ...options} = props as BarChartProps
      return new BarChart(data, options)
    }
    case 'tui-line-chart': {
      const {data, ...options} = props as LineChartProps
      return new LineChart(data, options)
    }
    case 'tui-log': {
      const {logs, ...options} = props as LogProps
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
    case 'br':
    case 'tui-br':
      return new TextLiteral('\n')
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
    case 'style':
    case 'tui-style':
      return new TextStyle(props as any)
    case 'tui-list':
      return new ScrollableList(props as any)
    case 'table':
    case 'tui-table':
      return new Table(props as any)
    case 'tui-text':
      return new TextProvider(props as any)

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
    case 'grid-columns':
    case 'tui-grid-columns':
      return new GridColumnsElement()
    case 'grid-column':
    case 'tui-grid-column':
      return new GridColumnElement(props as any)
    case 'page':
    case 'tui-page':
      return new Page(props as any)
    case 'page-section':
    case 'tui-page-section':
      return new Page.Section(props as any)

    default:
      throw new Error(`unknown component "${type}"`)
  }
}

export function render(screen: Screen, root: Root, rootNode: ReactNode) {
  const textBatch = new TextBatch()
  const managedAnimations = new WeakMap<View, readonly Animation<any>[]>()
  let finishTextBatch: (() => void) | undefined
  function rerender() {
    screen.render()
  }

  function syncAnimations(instance: View, value: AnimationsProp) {
    const previous = managedAnimations.get(instance) ?? []
    const next = [...new Set(animationValues(value))]
    if (
      previous.length === next.length &&
      previous.every((animation, index) => animation === next[index])
    ) {
      return
    }

    for (const animation of previous) {
      if (!next.includes(animation)) {
        instance.removeAnimation(animation)
      }
    }
    for (const animation of next) {
      if (!previous.includes(animation)) {
        instance.addAnimation(animation)
      }
    }

    if (next.length) {
      managedAnimations.set(instance, next)
    } else {
      managedAnimations.delete(instance)
    }
  }

  function removeFromTextContainer(child: View): boolean {
    // TextContainer.add() puts TextLiterals/TextStyles into #nodes (accessed
    // via .nodes), NOT into .children (which holds generated Text views).
    // Follow the physical parent instead of searching the React parent. Some
    // core containers (for example Notification) proxy their React children
    // into an internal layout container.
    const textContainer = child.parent
    if (!(textContainer instanceof TextContainer)) {
      return false
    }

    const parent = textContainer.parent
    textContainer.removeChild(child)
    if (textContainer.nodes.length === 0 && acceptsChildren(parent)) {
      removeManagedChild(parent, textContainer)
    }
    return true
  }

  type ChildHost = Container | Table<any> | Plot

  // Most views that accept React children are Containers. Table manages rows,
  // while Plot is a View with its own chart-only add/remove API.
  function acceptsChildren(parent: View | undefined): parent is ChildHost {
    return (
      parent instanceof Container ||
      parent instanceof Table ||
      parent instanceof Plot
    )
  }

  function assertAcceptsChildren(parent: View): asserts parent is ChildHost {
    if (!acceptsChildren(parent)) {
      throw new Error(`${parent.constructor.name} does not accept children`)
    }
  }

  function managedChildren(parent: ChildHost): readonly View[] {
    return parent instanceof Plot ? parent.charts : parent.children
  }

  function addManagedChild(parent: ChildHost, child: View, at?: number) {
    if (parent instanceof Plot) {
      assertChart(child)
      parent.add(child, at)
    } else if (parent instanceof Table) {
      parent.addRow(child, at)
    } else {
      parent.add(child, at)
    }
  }

  function assertChart(child: View): asserts child is Chart {
    if (!(child instanceof Chart)) {
      throw new Error('Plot only accepts Chart children')
    }
  }

  function removeManagedChild(parent: ChildHost, child: View) {
    if (parent instanceof Plot) {
      assertChart(child)
      parent.remove(child)
    } else if (parent instanceof Table) {
      parent.removeRow(child)
    } else {
      parent.removeChild(child)
    }
  }

  function removeChild(container: ChildHost, child: View) {
    assertAcceptsChildren(container)
    if (
      (child instanceof TextLiteral || child instanceof TextStyle) &&
      removeFromTextContainer(child)
    ) {
      return
    }

    // Call the logical React parent's implementation even when it differs
    // from child.parent. Proxy containers override removeChild() to forward
    // this operation to their internal child container.
    removeManagedChild(container, child)
  }

  function appendChild(parentInstance: ChildHost, child: View, before?: View) {
    assertAcceptsChildren(parentInstance)
    if (parentInstance instanceof Plot) {
      assertChart(child)
    }
    if (
      parentInstance instanceof TextStyle &&
      (child instanceof TextLiteral || child instanceof TextStyle)
    ) {
      // do not do the TextContainer song and dance
    } else if (child instanceof TextLiteral || child instanceof TextStyle) {
      if (before) {
        if (before.parent === parentInstance) {
          const beforeIndex = managedChildren(parentInstance).indexOf(before)
          if (~beforeIndex) {
            const previousChild = managedChildren(parentInstance).at(
              beforeIndex - 1,
            )
            if (previousChild instanceof TextContainer) {
              previousChild.add(child)
            } else {
              const textContainer = new TextContainer(textBatch)
              addManagedChild(parentInstance, textContainer, beforeIndex)
              textContainer.add(child)
            }
            return
          }
        }

        if (
          before.parent instanceof TextContainer &&
          before.parent.parent === parentInstance
        ) {
          const textContainer = before.parent
          const beforeIndex = textContainer.nodes.indexOf(before)
          if (~beforeIndex) {
            textContainer.add(child, beforeIndex)
            return
          }
        }
      }

      const lastChild = managedChildren(parentInstance).at(-1)
      let textContainer: TextContainer
      if (lastChild instanceof TextContainer) {
        textContainer = lastChild
      } else {
        textContainer = new TextContainer(textBatch)
        addManagedChild(parentInstance, textContainer)
      }

      textContainer.add(child)
      return
    }

    let index: number | undefined = before
      ? managedChildren(parentInstance).indexOf(before)
      : -1
    if (index === -1) {
      index = undefined
    } else {
      // Adding a child removes its old slot before inserting it. Plot does not
      // set child.parent, so use its chart list to detect keyed moves too.
      const oldIndex = managedChildren(parentInstance).indexOf(child)
      if (oldIndex !== -1 && oldIndex < index) {
        index -= 1
      }
    }

    addManagedChild(parentInstance, child, index)
  }

  const reconciler = ReactReconciler({
    supportsPersistence: false,
    supportsHydration: false,
    isPrimaryRenderer: true,

    getRootHostContext(root: Root): HostContext {
      return {screen, root}
    },
    getChildHostContext(
      _parentHostContext: HostContext,
      type: string,
      _root: Root,
    ) {
      return {type}
    },
    clearContainer(root: Root) {
      root.removeAllChildren()
    },

    createInstance(
      type: string,
      props: Props,
      _root: Root,
      _hostContext: HostContext,
      _internalInstanceHandle: object,
    ) {
      const {
        children: _children,
        child: _child,
        animations,
        ...hostProps
      } = props as any
      const instance = createInstance(type, hostProps)
      syncAnimations(instance, animations)
      return instance
    },
    createTextInstance(text: string) {
      return new TextLiteral(text)
    },

    appendInitialChild(parentInstance: ChildHost, child: View) {
      appendChild(parentInstance, child, undefined)
    },
    appendChild(parentInstance: ChildHost, child: View) {
      appendChild(parentInstance, child, undefined)
    },
    insertBefore(parentInstance: ChildHost, child: View, beforeChild: View) {
      appendChild(parentInstance, child, beforeChild)
    },

    appendChildToContainer(root: Root, child: View) {
      appendChild(root, child)
    },
    insertInContainerBefore(root: Root, child: View, beforeChild: View) {
      appendChild(root, child, beforeChild)
    },

    removeChild(container: ChildHost, child: View) {
      removeChild(container, child)
    },
    removeChildFromContainer(container: Root, child: View) {
      removeChild(container, child)
    },
    detachDeletedInstance(node: View) {
      syncAnimations(node, undefined)
    },

    finalizeInitialChildren(_instance: View) {
      return false
    },
    prepareForCommit() {
      finishTextBatch = textBatch.begin()
      return null
    },
    resetAfterCommit() {
      try {
        finishTextBatch?.()
      } finally {
        finishTextBatch = undefined
      }
      rerender()
    },

    commitMount(
      _instance: View,
      _type: string,
      _newProps: Props,
      _internalInstanceHandle: object,
    ) {
      // not needed as long as finalizeInitialChildren returns `false`
    },

    commitTextUpdate(
      textInstance: TextLiteral,
      _oldText: string,
      newText: string,
    ) {
      textInstance.text = newText
    },

    resetTextContent(instance: TextLiteral) {
      instance.text = ''
    },
    shouldSetTextContent(_type: string, _props: Props) {
      return false
    },

    prepareUpdate(
      _instance: View,
      _type: string,
      oldProps: any,
      newProps: any,
      _rootContainer: unknown,
      _hostContext: unknown,
    ) {
      for (const prop in oldProps) {
        if (!Object.hasOwn(oldProps, prop)) {
          continue
        }

        const same =
          prop === 'animations'
            ? sameAnimations(oldProps[prop], newProps[prop])
            : isSame(oldProps[prop], newProps[prop])
        if (!same) {
          // difference found - we just return a non-null here to indicate "difference"
          return []
        }
      }

      for (const prop in newProps) {
        // if we already checked it, or it isn't an own-prop on newProps, continue
        if (Object.hasOwn(oldProps, prop) || !Object.hasOwn(newProps, prop)) {
          continue
        }

        const same =
          prop === 'animations'
            ? sameAnimations(oldProps[prop], newProps[prop])
            : isSame(oldProps[prop], newProps[prop])
        if (!same) {
          // difference found - we just return a non-null here to indicate "difference"
          return []
        }
      }

      return null
    },
    commitUpdate(
      node: View,
      _updatePayload: [PropertyKey, any][],
      type: string,
      oldProps: Props,
      newProps: Props,
      _internalInstanceHandle: object,
    ) {
      const {
        children: _children,
        child: _child,
        animations,
        ...updates
      } = newProps as any
      // if (children !== undefined && node instanceof TextLiteral) {
      //   updates.text = childrenToText(children)
      // }

      if (type === 'tui-log' && node instanceof Log) {
        const {logs, ...viewProps} = updates as LogProps
        if ('logs' in newProps || 'logs' in oldProps) {
          node.setLogs(logs ?? [])
        }
        node.update(viewProps)
      } else {
        node.update(updates)
      }
      syncAnimations(node, animations)
    },

    supportsMutation: true,
    getPublicInstance(instance: View) {
      return instance
    },
    preparePortalMount() {},
    scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout,
    noTimeout: -1,
    getCurrentEventPriority() {
      return DefaultEventPriority
    },
    getInstanceFromNode(): ReactReconciler.Fiber | null | undefined {
      throw new Error('Function not implemented.')
    },
    beforeActiveInstanceBlur() {
      throw new Error('Function not implemented.')
    },
    afterActiveInstanceBlur() {
      throw new Error('Function not implemented.')
    },
    prepareScopeUpdate() {
      throw new Error('Function not implemented.')
    },
    getInstanceFromScope() {
      throw new Error('Function not implemented.')
    },
  })

  const fiber = reconciler.createContainer(
    root,
    0,
    null,
    false,
    null,
    '',
    () => {},
    null,
  )

  reconciler.updateContainer(
    rootNode,
    fiber,
    null /* parentComponent */,
    null /* callback */,
  )

  return function unmount() {
    reconciler.updateContainer(null, fiber, null, null)
  }
}

export async function run(
  component: ReactNode,
  options?: Partial<ScreenOptions>,
): Promise<[Screen, Root, React.ReactNode, () => void]> {
  const root = new Root()
  const [screen, _] = await Screen.start(root, options)

  const unmount = render(screen, root, component)

  return [screen, root, component, unmount]
}
