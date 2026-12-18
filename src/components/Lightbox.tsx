import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { PhotoImage } from './PhotoImage'
import type { StudyPhoto } from '../data'

type LightboxProps = {
  photos: StudyPhoto[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
  seriesTitle: string
}

export function Lightbox({ photos, index, onChange, onClose, seriesTitle }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const pointerStart = useRef<number | null>(null)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const photo = photos[index]

  const go = (step: number) => {
    setDirection(step > 0 ? 'next' : 'prev')
    onChange((index + step + photos.length) % photos.length)
  }

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
      if (event.key !== 'Tab') return

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [index, onClose])

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${seriesTitle} 图片浏览`}
      ref={dialogRef}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox__top">
        <div>
          <span>{seriesTitle}</span>
          <strong>
            {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </strong>
        </div>
        <button ref={closeRef} className="icon-button icon-button--light" onClick={onClose} aria-label="关闭图片浏览">
          <X size={22} strokeWidth={1.6} />
        </button>
      </div>

      <div
        className="lightbox__stage"
        onPointerDown={(event) => {
          pointerStart.current = event.clientX
        }}
        onPointerUp={(event) => {
          if (pointerStart.current === null) return
          const distance = event.clientX - pointerStart.current
          if (Math.abs(distance) > 54) go(distance < 0 ? 1 : -1)
          pointerStart.current = null
        }}
      >
        <button className="lightbox__arrow lightbox__arrow--prev" onClick={() => go(-1)} aria-label="上一张">
          <ArrowLeft size={24} strokeWidth={1.6} />
        </button>
        <figure key={photo.id} className={`lightbox__figure lightbox__figure--${direction}`}>
          <PhotoImage photo={photo} width={2000} sizes="(max-width: 800px) 92vw, 76vw" eager alt={photo.alt} />
          <figcaption>
            <div>
              <span>{photo.title}</span>
              <h3>{photo.titleZh}</h3>
            </div>
            <p className="lightbox__poem">{photo.poem}</p>
          </figcaption>
        </figure>
        <button className="lightbox__arrow lightbox__arrow--next" onClick={() => go(1)} aria-label="下一张">
          <ArrowRight size={24} strokeWidth={1.6} />
        </button>
      </div>
      <div className="lightbox__progress" aria-hidden="true">
        {photos.map((item, itemIndex) => (
          <span key={item.id} className={itemIndex === index ? 'is-active' : ''} />
        ))}
      </div>
    </div>
  )
}
