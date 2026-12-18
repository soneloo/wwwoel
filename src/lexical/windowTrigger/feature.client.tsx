'use client'

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $findMatchingParent } from '@lexical/utils'
import {
  createClientFeature,
  FieldsDrawer,
  toolbarFeatureButtonsGroupWithItems,
  useEditorConfigContext,
  useLexicalDrawer,
} from '@payloadcms/richtext-lexical/client'
import { formatDrawerSlug, useEditDepth } from '@payloadcms/ui'
import { COMMAND_PRIORITY_LOW, createCommand, $getSelection, $isRangeSelection } from 'lexical'
import { useEffect } from 'react'

import { $isWindowTriggerNode, $toggleWindowTrigger, WindowTriggerNode } from './node'

const OPEN_WINDOW_TRIGGER_COMMAND = createCommand<void>('OPEN_WINDOW_TRIGGER_COMMAND')

function WindowTriggerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.5 6.2h13" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function windowIdFromDrawer(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (typeof value === 'string' && value && !Number.isNaN(Number(value))) return Number(value)
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'number') return id
    if (typeof id === 'string' && !Number.isNaN(Number(id))) return Number(id)
  }
  return null
}

function WindowTriggerPlugin() {
  const [editor] = useLexicalComposerContext()
  const {
    fieldProps: { schemaPath },
    uuid,
  } = useEditorConfigContext()
  const editDepth = useEditDepth()
  const drawerSlug = formatDrawerSlug({ slug: `window-trigger-${uuid}`, depth: editDepth })
  const { toggleDrawer } = useLexicalDrawer(drawerSlug)

  useEffect(() => {
    return editor.registerCommand(
      OPEN_WINDOW_TRIGGER_COMMAND,
      () => {
        toggleDrawer()
        return true
      },
      COMMAND_PRIORITY_LOW,
    )
  }, [editor, toggleDrawer])

  return (
    <FieldsDrawer
      featureKey="windowTrigger"
      schemaPath={schemaPath}
      schemaPathSuffix="fields"
      drawerSlug={drawerSlug}
      drawerTitle="Otwórz okno"
      handleDrawerSubmit={(_fields, data) => {
        const windowId = windowIdFromDrawer(data?.window)
        if (!windowId) return
        editor.update(() => {
          $toggleWindowTrigger({ window: windowId })
        })
      }}
    />
  )
}

const toolbarGroups = [
  toolbarFeatureButtonsGroupWithItems([
    {
      ChildComponent: WindowTriggerIcon,
      key: 'windowTrigger',
      label: () => 'Otwórz okno',
      order: 2,
      isActive: ({ selection }) => {
        if (!$isRangeSelection(selection)) return false
        const node = selection.anchor.getNode()
        return $findMatchingParent(node, $isWindowTriggerNode) != null
      },
      isEnabled: ({ selection }) => {
        return Boolean($isRangeSelection(selection) && $getSelection()?.getTextContent()?.length)
      },
      onSelect: ({ editor, isActive }) => {
        if (isActive) {
          editor.update(() => $toggleWindowTrigger(null))
          return
        }
        editor.dispatchCommand(OPEN_WINDOW_TRIGGER_COMMAND, undefined)
      },
    },
  ]),
]

export const WindowTriggerFeatureClient = createClientFeature({
  nodes: [WindowTriggerNode],
  plugins: [{ Component: WindowTriggerPlugin, position: 'normal' }],
  toolbarFixed: { groups: toolbarGroups },
  toolbarInline: { groups: toolbarGroups },
})
