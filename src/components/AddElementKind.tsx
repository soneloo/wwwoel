'use client'

import { Button, useForm, useTranslation } from '@payloadcms/ui'
import { useEffect, useId, useRef, useState } from 'react'

type Kind = 'graphic' | 'content'

type Props = {
  path: string
  readOnly?: boolean
  schemaPath: string
}

export function AddElementKind({ path, readOnly, schemaPath }: Props) {
  const { addFieldRow } = useForm()
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Node) || rootRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const create = (kind: Kind) => {
    addFieldRow({
      path,
      schemaPath,
      subFieldState: {
        kind: {
          initialValue: kind,
          passesCondition: true,
          valid: true,
          value: kind,
        },
      },
    })
    setOpen(false)
  }

  if (readOnly) return null

  return (
    <div className="add-element" ref={rootRef}>
      <Button
        buttonStyle="icon-label"
        icon="plus"
        iconPosition="left"
        iconStyle="with-border"
        extraButtonProps={{ 'aria-expanded': open, 'aria-controls': titleId }}
        onClick={() => setOpen((current) => !current)}
      >
        {t('fields:addLabel', { label: 'Element' })}
      </Button>
      {open ? (
        <div className="add-element__choice" role="dialog" aria-labelledby={titleId}>
          <span id={titleId}>Rodzaj</span>
          <button type="button" onClick={() => create('graphic')}>
            Graficzny
          </button>
          <button type="button" onClick={() => create('content')}>
            Treść
          </button>
        </div>
      ) : null}
    </div>
  )
}
