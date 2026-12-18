'use client'

import { useEffect, useState } from 'react'

export type ElementLayout = 'phone' | 'wide'

const layouts = new Map<string, ElementLayout>()
const listeners = new Set<() => void>()

export function elementKey(path: string) {
  const match = /elements\.\d+/.exec(path)
  return match ? match[0] : path
}

export function getElementLayout(key: string): ElementLayout {
  return layouts.get(key) ?? 'wide'
}

export function setElementLayout(key: string, layout: ElementLayout) {
  if (layouts.get(key) === layout) return
  layouts.set(key, layout)
  for (const listener of listeners) listener()
}

export function useElementLayout(path: string) {
  const key = elementKey(path)
  const [layout, setLayout] = useState<ElementLayout>(() => getElementLayout(key))

  useEffect(() => {
    const listener = () => setLayout(getElementLayout(key))
    listeners.add(listener)
    setLayout(getElementLayout(key))
    return () => {
      listeners.delete(listener)
    }
  }, [key])

  return layout
}
