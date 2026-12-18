import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowDown, Maximize2, MousePointer2, Rotate3d } from 'lucide-react'
import spherePhotoData from '../spherePhotos.json'
import { publicAsset, type StudyPhoto } from '../data'
import { Lightbox } from './Lightbox'

const photos = spherePhotoData as unknown as StudyPhoto[]
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function ImageSphere() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<number | null>(null)
  const visibleRef = useRef(true)
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const rotationRef = useRef({ x: -8, y: -18 })
  const targetRef = useRef({ x: -8, y: -18 })
  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, x: -8, y: -18 })

  const geometry = useMemo(
    () =>
      photos.map((_, index) => {
        const y = 1 - ((index + 0.5) / photos.length) * 2
        const radius = Math.sqrt(Math.max(0, 1 - y * y))
        const theta = GOLDEN_ANGLE * index
        const x = Math.cos(theta) * radius
        const z = Math.sin(theta) * radius
        return {
          longitude: (Math.atan2(x, z) * 180) / Math.PI,
          latitude: (Math.asin(y) * 180) / Math.PI,
        }
      }),
    [],
  )

  const closeLightbox = useCallback(() => setSelectedIndex(null), [])

  useEffect(() => {
    selectedRef.current = selectedIndex
  }, [selectedIndex])

  useEffect(() => {
    const stage = stageRef.current
    const world = worldRef.current
    if (!stage || !world) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
    }, { threshold: 0.04 })
    observer.observe(stage)

    let frame = 0
    let previousTime = performance.now()

    const render = (time: number) => {
      const delta = Math.min(34, time - previousTime)
      previousTime = time
      const canMove = visibleRef.current && !document.hidden && selectedRef.current === null

      if (canMove && !draggingRef.current && !reducedMotion) {
        targetRef.current.y += delta * 0.0044
      }

      rotationRef.current.x += (targetRef.current.x - rotationRef.current.x) * 0.085
      rotationRef.current.y += (targetRef.current.y - rotationRef.current.y) * 0.085
      world.style.transform = `rotateX(${rotationRef.current.x.toFixed(3)}deg) rotateY(${rotationRef.current.y.toFixed(3)}deg)`
      frame = requestAnimationFrame(render)
    }

    frame = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    movedRef.current = false
    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: targetRef.current.x,
      y: targetRef.current.y,
    }
  }

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = event.clientX - dragStartRef.current.pointerX
    const dy = event.clientY - dragStartRef.current.pointerY
    if (Math.hypot(dx, dy) > 5) movedRef.current = true
    targetRef.current = {
      x: clamp(dragStartRef.current.x - dy * 0.2, -42, 42),
      y: dragStartRef.current.y + dx * 0.3,
    }
  }

  const endDrag = () => {
    draggingRef.current = false
    window.setTimeout(() => {
      movedRef.current = false
    }, 80)
  }

  return (
    <section className="sphere-opening" id="top" aria-labelledby="sphere-title">
      <div className="sphere-opening__aurora" aria-hidden="true" />
      <div className="sphere-opening__noise" aria-hidden="true" />

      <div className="shell sphere-opening__inner">
        <div className="sphere-opening__meta">
          <span><i /> AURORA / IMAGE SPHERE 00</span>
          <span>{String(photos.length).padStart(2, '0')} FRAGMENTS IN ORBIT</span>
        </div>

        <div className="sphere-opening__copy">
          <p className="eyebrow">EVERY IMAGE BECOMES A COORDINATE</p>
          <h1 id="sphere-title" data-reveal>进入<br /><em>影像星球。</em></h1>
          <p className="sphere-opening__lead" data-reveal>
            其余的记忆碎片围绕同一颗球体缓慢运行。拖动它，让画面彼此遮挡、靠近与分离；点击任意一张，把那一秒放大。
          </p>
          <div className="sphere-opening__legend" data-reveal>
            <span><Rotate3d size={17} strokeWidth={1.5} /> 拖拽旋转球体</span>
            <span><Maximize2 size={16} strokeWidth={1.5} /> 点击放大画面</span>
          </div>
        </div>

        <div
          className="sphere-stage"
          ref={stageRef}
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
        >
          <div className="sphere-stage__halo" aria-hidden="true" />
          <div className="sphere-stage__orbit sphere-stage__orbit--one" aria-hidden="true" />
          <div className="sphere-stage__orbit sphere-stage__orbit--two" aria-hidden="true" />
          <div className="sphere-stage__axis" aria-hidden="true"><i /><i /></div>

          <div className="sphere-scene">
            <div className="sphere-world" ref={worldRef}>
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  className="sphere-card"
                  style={
                    {
                      '--card-index': index,
                      transform: `translate(-50%, -50%) rotateY(${geometry[index].longitude}deg) rotateX(${-geometry[index].latitude}deg) translateZ(var(--sphere-radius))`,
                    } as CSSProperties
                  }
                  aria-label={`放大 ${photo.titleZh}`}
                  onClick={(event) => {
                    if (movedRef.current) {
                      event.preventDefault()
                      movedRef.current = false
                      return
                    }
                    setSelectedIndex(index)
                  }}
                >
                  <img
                    src={publicAsset(`assets/sphere/${photo.slug}-320.webp`)}
                    alt={photo.alt}
                    draggable={false}
                    loading={index < 16 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <span aria-hidden="true"><Maximize2 size={13} /></span>
                </button>
              ))}
            </div>
          </div>

          <div className="sphere-stage__counter" aria-hidden="true">
            <strong>{String(photos.length).padStart(2, '0')}</strong>
            <span>IMAGES<br />ONE FIELD</span>
          </div>
          <div className="sphere-stage__drag-hint" aria-hidden="true">
            <MousePointer2 size={15} strokeWidth={1.5} /> DRAG TO ORBIT
          </div>
        </div>

        <div className="sphere-opening__foot">
          <a href="#hero">继续下潜，进入 Aurora <ArrowDown size={16} /></a>
          <span>3D FIELD · AUTO ORBIT · CLICK TO EXPAND</span>
        </div>
      </div>

      {selectedIndex !== null && (
        <Lightbox
          photos={photos}
          index={selectedIndex}
          onChange={setSelectedIndex}
          onClose={closeLightbox}
          seriesTitle={`影像星球 / ${String(selectedIndex + 1).padStart(2, '0')} · ${photos.length}`}
        />
      )}
    </section>
  )
}
