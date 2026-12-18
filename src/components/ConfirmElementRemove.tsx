'use client'

import { useEffect } from 'react'

function elementRowOf(button: Element) {
  const nearest = button.closest('.array-field__row, .blocks-field__row')
  if (!nearest?.classList.contains('array-field__row')) return null
  const row = nearest.parentElement
  if (!row?.id.startsWith('elements-row-')) return null
  if (!row.parentElement?.classList.contains('array-field__draggable-rows')) return null
  if (row.parentElement.parentElement?.id !== 'field-elements') return null
  return row
}

function elementName(row: Element) {
  const label = row.querySelector('.element-row-label')
  const name = label?.childNodes[0]?.textContent?.trim()
  return name || 'ten element'
}

export function ConfirmElementRemove() {
  useEffect(() => {
    let armedName: string | null = null

    const arm = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const button = target.closest('.array-actions__button')
      if (!button) return
      const row = elementRowOf(button)
      armedName = row ? elementName(row) : null
    }

    const confirmRemove = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (!target.closest('.array-actions__remove') || !armedName) return
      const name = armedName
      armedName = null
      if (window.confirm(`Usunąć element „${name}” ze strony głównej?`)) return
      event.preventDefault()
      event.stopPropagation()
    }

    document.addEventListener('pointerdown', arm, true)
    document.addEventListener('click', confirmRemove, true)
    return () => {
      document.removeEventListener('pointerdown', arm, true)
      document.removeEventListener('click', confirmRemove, true)
    }
  }, [])

  return null
}
