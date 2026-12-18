'use client'

import { $getSelectionStyleValueForProperty, $patchStyleText } from '@lexical/selection'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { createClientFeature, toolbarFeatureButtonsGroupWithItems } from '@payloadcms/richtext-lexical/client'
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  type LexicalEditor,
  type RangeSelection,
} from 'lexical'
import { useEffect, useRef, useState } from 'react'

import { toPickerHex } from './color'

const openers = new WeakMap<LexicalEditor, () => void>()

function TextColorPlugin() {
  const [editor] = useLexicalComposerContext()
  const inputRef = useRef<HTMLInputElement>(null)
  const saved = useRef<RangeSelection | null>(null)

  useEffect(() => {
    openers.set(editor, () => {
      editor.getEditorState().read(() => {
        const selection = $getSelection()
        saved.current = $isRangeSelection(selection) ? selection.clone() : null
        const current = $isRangeSelection(selection)
          ? $getSelectionStyleValueForProperty(selection, 'color', '#111111')
          : '#111111'
        if (inputRef.current) inputRef.current.value = toPickerHex(current)
      })
      inputRef.current?.click()
    })
    return () => {
      openers.delete(editor)
    }
  }, [editor])

  return (
    <input
      ref={inputRef}
      className="text-color-plugin-input"
      type="color"
      tabIndex={-1}
      aria-hidden="true"
      defaultValue="#111111"
      onChange={(event) => {
        const next = event.target.value
        editor.update(() => {
          if (saved.current) $setSelection(saved.current.clone())
          const selection = $getSelection()
          if ($isRangeSelection(selection)) $patchStyleText(selection, { color: next })
        })
      }}
    />
  )
}

function TextColorButton({ editor }: { editor: LexicalEditor }) {
  const [color, setColor] = useState('#111111')

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection()
        if (!$isRangeSelection(selection)) return
        setColor(toPickerHex($getSelectionStyleValueForProperty(selection, 'color', '#111111')))
      })
    })
  }, [editor])

  return (
    <button
      type="button"
      className="text-color-control"
      aria-label="Kolor tekstu"
      title="Kolor tekstu"
      onMouseDown={(event) => {
        event.preventDefault()
        openers.get(editor)?.()
      }}
    >
      <span className="text-color-control__mark" style={{ borderBottomColor: color }}>
        A
      </span>
    </button>
  )
}

export const TextColorFeatureClient = createClientFeature({
  plugins: [{ Component: TextColorPlugin, position: 'normal' }],
  toolbarFixed: {
    groups: [
      toolbarFeatureButtonsGroupWithItems([
        { Component: TextColorButton, key: 'textColor', order: 3 },
      ]),
    ],
  },
  toolbarInline: {
    groups: [
      toolbarFeatureButtonsGroupWithItems([
        { Component: TextColorButton, key: 'textColor', order: 3 },
      ]),
    ],
  },
})
