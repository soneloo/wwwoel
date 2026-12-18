'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import type { CSSProperties } from 'react'

import { toPickerHex } from '@/lexical/textColor/color'

export const ColorField: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { setValue, showError, value } = useField<string>({ path })
  const text = typeof value === 'string' ? value : ''
  const width = field.admin && 'width' in field.admin ? field.admin.width : undefined
  const style = width ? ({ '--field-width': width } as CSSProperties) : undefined
  const description = field.admin && 'description' in field.admin ? field.admin.description : undefined

  return (
    <div className={`field-type text color-field ${field.admin?.className ?? ''}`} style={style}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="color-field__row">
        <input
          aria-label={typeof field.label === 'string' ? field.label : 'Kolor'}
          className="color-field__picker"
          disabled={readOnly}
          type="color"
          value={toPickerHex(text)}
          onChange={(event) => setValue(event.target.value)}
        />
        <input
          disabled={readOnly}
          id={`field-${path.replace(/\./g, '__')}`}
          name={path}
          type="text"
          value={text}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      <FieldError path={path} showError={showError} />
      {typeof description === 'string' || !description ? (
        <FieldDescription description={description} path={path} />
      ) : null}
    </div>
  )
}
