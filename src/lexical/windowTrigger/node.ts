import {
  $applyNodeReplacement,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  ElementNode,
  type LexicalNode,
  type NodeKey,
  type SerializedElementNode,
} from 'lexical'

export type WindowTriggerFields = {
  window?: number | null
}

export type SerializedWindowTriggerNode = SerializedElementNode & {
  fields: WindowTriggerFields
  type: 'window-trigger'
  version: 1
}

export class WindowTriggerNode extends ElementNode {
  __fields: WindowTriggerFields

  constructor(fields: WindowTriggerFields = {}, key?: NodeKey) {
    super(key)
    this.__fields = fields
  }

  static getType(): string {
    return 'window-trigger'
  }

  static clone(node: WindowTriggerNode): WindowTriggerNode {
    return new WindowTriggerNode(node.__fields, node.__key)
  }

  static importJSON(serialized: SerializedWindowTriggerNode): WindowTriggerNode {
    return $createWindowTriggerNode(serialized.fields).updateFromJSON(serialized)
  }

  exportJSON(): SerializedWindowTriggerNode {
    return {
      ...super.exportJSON(),
      fields: this.getFields(),
      type: 'window-trigger',
      version: 1,
    }
  }

  createDOM(): HTMLElement {
    const element = document.createElement('span')
    element.className = 'window-trigger'
    return element
  }

  updateDOM(): false {
    return false
  }

  isInline(): true {
    return true
  }

  canBeEmpty(): false {
    return false
  }

  getFields(): WindowTriggerFields {
    return this.getLatest().__fields
  }

  setFields(fields: WindowTriggerFields): void {
    const writable = this.getWritable()
    writable.__fields = fields
  }
}

export function $createWindowTriggerNode(fields: WindowTriggerFields): WindowTriggerNode {
  return $applyNodeReplacement(new WindowTriggerNode(fields))
}

export function $isWindowTriggerNode(node: LexicalNode | null | undefined): node is WindowTriggerNode {
  return node instanceof WindowTriggerNode
}

export function $toggleWindowTrigger(fields: WindowTriggerFields | null): void {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return
  const nodes = selection.extract()

  if (fields === null) {
    for (const node of nodes) {
      const parent = node.getParent()
      if (!$isWindowTriggerNode(parent)) continue
      for (const child of parent.getChildren()) parent.insertBefore(child)
      parent.remove()
    }
    return
  }

  let previousParent: ElementNode | null = null
  let trigger: WindowTriggerNode | null = null

  for (const node of nodes) {
    const parent = node.getParent()
    if (parent === trigger || parent === null || ($isElementNode(node) && !node.isInline())) continue

    if ($isWindowTriggerNode(parent)) {
      parent.setFields(fields)
      continue
    }

    if (!parent.is(previousParent)) {
      previousParent = parent
      trigger = $createWindowTriggerNode(fields)
      node.insertBefore(trigger)
    }

    if (trigger) trigger.append(node)
  }

  if (trigger && trigger.getChildrenSize() === 0) trigger.remove()
}
