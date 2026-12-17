import { RichText } from '@payloadcms/richtext-lexical/react'

import type { Window } from '@/payload-types'

import { BubbleButton } from './BubbleButton'
import { PdfViewer } from './PdfViewer'
import { mediaUrl } from '@/lib/media'

export type ContentBlocks = NonNullable<Window['content']>

export function WindowContent({ blocks }: { blocks: ContentBlocks | null | undefined }) {
  if (!blocks?.length) return <p className="muted">(puste — uzupełnij w panelu)</p>

  return (
    <>
      {blocks.map((block) => {
        switch (block.blockType) {
          case 'text':
            return block.content ? (
              <RichText key={block.id} className="rt" data={block.content as never} />
            ) : null
          case 'image': {
            const src = mediaUrl(block.image)
            return src ? (
              <figure key={block.id} className="win-figure">
                <img src={src} alt={typeof block.image === 'object' ? (block.image.alt ?? '') : ''} />
                {block.caption ? <figcaption>{block.caption}</figcaption> : null}
              </figure>
            ) : null
          }
          case 'pdf': {
            const src = mediaUrl(block.file)
            return src ? <PdfViewer key={block.id} url={src} height={block.height ?? 360} /> : null
          }
          case 'button': {
            const file = typeof block.file === 'object' ? block.file : null
            if (block.action === 'download') {
              return file?.url ? (
                <BubbleButton
                  key={block.id}
                  label={block.label}
                  downloadUrl={file.url}
                  downloadName={file.filename}
                />
              ) : null
            }
            const external = block.destination === 'external'
            return (
              <BubbleButton
                key={block.id}
                label={block.label}
                href={external ? block.url : block.page}
                external={external}
              />
            )
          }
          default:
            return null
        }
      })}
    </>
  )
}
