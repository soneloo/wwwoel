'use client'

import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedLexicalNode } from 'lexical'
import { useContext, type ReactNode } from 'react'

import { WindowOpenContext } from './HomeWindows'

type Data = Parameters<typeof RichText>[0]['data']

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  'window-trigger': ({ node, nodesToJSX }) => {
    const trigger = node as { children?: SerializedLexicalNode[]; fields?: { window?: unknown } }
    const windowId = windowIdOf(trigger.fields?.window)
    const children = nodesToJSX({ nodes: trigger.children ?? [] })
    if (!windowId) return <span>{children}</span>
    return <WindowTriggerButton windowId={windowId}>{children}</WindowTriggerButton>
  },
})

export function WindowRichText({ className, data }: { className?: string; data: Data }) {
  return <RichText className={className} converters={converters} data={data} />
}

function WindowTriggerButton({ windowId, children }: { windowId: number; children: ReactNode }) {
  const open = useContext(WindowOpenContext)
  return (
    <button type="button" className="win-trigger" onClick={(event) => open(windowId, event.currentTarget)}>
      {children}
    </button>
  )
}

function windowIdOf(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'number') return value.id
  return null
}
