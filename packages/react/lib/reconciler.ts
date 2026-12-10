import React from 'react'
import type {ReactNode} from 'react'
import ReactReconciler from 'react-reconciler'
import {DefaultEventPriority} from 'react-reconciler/constants.js'
import {
  acceptsChildren,
  addManagedChild,
  assertAcceptsChildren,
  type Animation,
  type ChildHost,
  createView,
  insertView,
  isRegisteredElement,
  managedChildren,
  registerElement as registerCoreElement,
  removeManagedChild,
  Root,
  Screen,
  type ScreenOptions,
  updateView,
  View,
  type ViewFactory,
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

/**
 * Register a custom element type for the React reconciler.
 * External packages (e.g. @teaui/subprocess) can call this to add new JSX elements.
 *
 * @example
 * registerElement('tui-subprocess', (props) => new Subprocess(props))
 */
export function registerElement(type: string, factory: ViewFactory) {
  registerCoreElement(type, factory)
}

function createInstance(type: string, props: Props): any {
  if (isRegisteredElement(type)) {
    return createView(type, props)
  }

  // React-only elements: the text system and the Grid column descriptions
  switch (type) {
    case 'br':
    case 'tui-br':
      return new TextLiteral('\n')
    case 'style':
    case 'tui-style':
      return new TextStyle(props as any)
    case 'tui-text':
      return new TextProvider(props as any)
    case 'grid-columns':
    case 'tui-grid-columns':
      return new GridColumnsElement()
    case 'grid-column':
    case 'tui-grid-column':
      return new GridColumnElement(props as any)
  }

  const view = createView(type, props)
  if (!view) {
    throw new Error(`unknown component "${type}"`)
  }
  return view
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

    insertView(parentInstance, child, before)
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

      if (type === 'tui-log' && 'logs' in oldProps && !('logs' in newProps)) {
        updates.logs = []
      }
      updateView(node, type, updates)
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
