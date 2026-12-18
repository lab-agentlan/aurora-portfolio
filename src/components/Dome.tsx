import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react'
import { PhotoImage } from './PhotoImage'
import type { StudyPhoto } from '../data'

type DomeProps = {
  photos: StudyPhoto[]
  activeId: string
  onPhotoChange: (photo: StudyPhoto) => void
}

export function Dome({ photos, activeId, onPhotoChange }: DomeProps) {
  const activeIndex = Math.max(0, photos.findIndex((photo) => photo.id === activeId))
  const activePhoto = photos[activeIndex]
  const stageRef = useRef<HTMLDivElement>(null)
  const pointerStart = useRef<number | null>(null)
  const frame = useRef<number | null>(null)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')

  const goTo = (index: number, explicitDirection?: 'next' | 'prev') => {
    const length = photos.length
    const nextIndex = (index + length) % length
    setDirection(explicitDirection ?? (index >= activeIndex ? 'next' : 'prev'))
    onPhotoChange(photos[nextIndex])
  }

  const setTilt = (x: number, y: number) => {
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      stageRef.current?.style.setProperty('--tilt-y', `${x}deg`)
      stageRef.current?.style.setProperty('--tilt-x', `${y}deg`)
    })
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 4.6
    const y = -((event.clientY - bounds.top) / bounds.height - 0.5) * 3.2
    setTilt(y, x)
  }

  const resetTilt = () => setTilt(0, 0)

  return (
    <div className="dome-experience">
      <div
        ref={stageRef}
        className="dome-stage"
        style={{ '--active-color': activePhoto.color } as CSSProperties}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          resetTilt()
          pointerStart.current = null
        }}
        onPointerDown={(event) => {
          pointerStart.current = event.clientX
        }}
        onPointerUp={(event) => {
          if (pointerStart.current === null) return
          const distance = event.clientX - pointerStart.current
          if (Math.abs(distance) > 54) goTo(activeIndex + (distance < 0 ? 1 : -1), distance < 0 ? 'next' : 'prev')
          pointerStart.current = null
        }}
      >
        <div className="dome-stage__halo" aria-hidden="true" />
        <div className="dome-shell" aria-hidden="true">
          <div className="dome-shell__rib dome-shell__rib--one" />
          <div className="dome-shell__rib dome-shell__rib--two" />
          <div className="dome-shell__rib dome-shell__rib--three" />
          <div className="dome-shell__meridian" />
          <div className="dome-shell__equator" />
        </div>

        <div className="dome-world">
          {photos.map((photo, index) => {
            let offset = index - activeIndex
            if (offset > photos.length / 2) offset -= photos.length
            if (offset < -photos.length / 2) offset += photos.length
            const distance = Math.abs(offset)
            const isActive = index === activeIndex
            const visible = distance <= 3
            const left = 50 + offset * 21
            const transform = `translate3d(-50%, calc(-50% + ${distance * 28}px), 0) rotateY(${-offset * 15}deg) rotateZ(${offset * 1.6}deg) scale(${isActive ? 1.06 : Math.max(0.62, 0.91 - distance * 0.09)})`

            return (
              <button
                key={photo.id}
                type="button"
                className={`dome-tile${isActive ? ' is-active' : ''}`}
                style={{
                  left: `${left}%`,
                  transform,
                  opacity: visible ? Math.max(0.2, 1 - distance * 0.25) : 0,
                  zIndex: 20 - distance,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
                onClick={() => goTo(index, index > activeIndex ? 'next' : 'prev')}
                aria-label={`切换到 ${photo.titleZh}，${photo.title}`}
                aria-pressed={isActive}
                tabIndex={visible ? 0 : -1}
              >
                <PhotoImage
                  photo={photo}
                  width={1200}
                  sizes="(max-width: 700px) 68vw, 34vw"
                  alt=""
                  draggable={false}
                />
                <span className="dome-tile__veil" aria-hidden="true" />
                <span className="dome-tile__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="dome-tile__caption" aria-hidden="true">
                  <small>{photo.title}</small>
                  <strong>{photo.titleZh}</strong>
                </span>
              </button>
            )
          })}
        </div>

        <div className="dome-floor" aria-hidden="true">
          <div className="dome-floor__reflection" />
          <span className="dome-floor__dot dome-floor__dot--one" />
          <span className="dome-floor__dot dome-floor__dot--two" />
          <span className="dome-floor__dot dome-floor__dot--three" />
        </div>

        <div className="dome-rail" aria-label="穹顶图片控制">
          <button className="icon-button icon-button--glass" onClick={() => goTo(activeIndex - 1, 'prev')} aria-label="上一张穹顶图片">
            <ArrowLeft size={20} strokeWidth={1.7} />
          </button>
          <div className="dome-rail__dots">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                className={index === activeIndex ? 'is-active' : ''}
                onClick={() => goTo(index)}
                aria-label={`查看第 ${index + 1} 张：${photo.titleZh}`}
                aria-current={index === activeIndex ? 'true' : undefined}
              >
                <span />
              </button>
            ))}
          </div>
          <button className="icon-button icon-button--glass" onClick={() => goTo(activeIndex + 1, 'next')} aria-label="下一张穹顶图片">
            <ArrowRight size={20} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      <div className={`dome-story dome-story--${direction}`} key={activePhoto.id} aria-live="polite">
        <div className="dome-story__number">
          <span>{String(activeIndex + 1).padStart(2, '0')}</span>
          <i />
          <span>{String(photos.length).padStart(2, '0')}</span>
        </div>
        <div className="dome-story__copy">
          <p>{activePhoto.title}</p>
          <h3>{activePhoto.titleZh}</h3>
          <span>{activePhoto.note}</span>
        </div>
        <div className="dome-story__hint">
          <MoveHorizontal size={18} strokeWidth={1.5} />
          <span>点击画面切换 / 拖动浏览 / ← →</span>
        </div>
      </div>
    </div>
  )
}
