import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, Image as ImageIcon } from 'lucide-react'
import {
  moods,
  photoPath,
  tagPalettes,
  tagPhrases,
  type MoodId,
  type PaletteId,
  type StudyPhoto,
} from '../data'

type TagLabProps = {
  photos: StudyPhoto[]
  photo: StudyPhoto
  onPhotoChange: (photo: StudyPhoto) => void
}

const TAG_WIDTH = 760
const TAG_HEIGHT = 1040

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function tagShape(ctx: CanvasRenderingContext2D) {
  ctx.beginPath()
  ctx.moveTo(138, 26)
  ctx.lineTo(622, 26)
  ctx.quadraticCurveTo(727, 26, 756, 154)
  ctx.lineTo(756, 966)
  ctx.quadraticCurveTo(756, 1012, 710, 1012)
  ctx.lineTo(50, 1012)
  ctx.quadraticCurveTo(4, 1012, 4, 966)
  ctx.lineTo(4, 154)
  ctx.quadraticCurveTo(33, 26, 138, 26)
  ctx.closePath()
}

function hashSerial(input: string) {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return `AUR-${(hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6)}`
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const imageRatio = image.naturalWidth / image.naturalHeight
  const targetRatio = width / height
  let sourceWidth = image.naturalWidth
  let sourceHeight = image.naturalHeight
  let sourceX = 0
  let sourceY = 0

  if (imageRatio > targetRatio) {
    sourceWidth = image.naturalHeight * targetRatio
    sourceX = (image.naturalWidth - sourceWidth) / 2
  } else {
    sourceHeight = image.naturalWidth / targetRatio
    sourceY = (image.naturalHeight - sourceHeight) / 2
  }

  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height)
}

export function TagLab({ photos, photo, onPhotoChange }: TagLabProps) {
  const [mood, setMood] = useState<MoodId>('serene')
  const [paletteId, setPaletteId] = useState<PaletteId>('pistachio')
  const [phrase, setPhrase] = useState<string>(tagPhrases[0])
  const [isReady, setIsReady] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = tagPalettes.find((item) => item.id === paletteId) ?? tagPalettes[0]
  const moodData = moods.find((item) => item.id === mood) ?? moods[0]
  const serial = useMemo(() => hashSerial(`${photo.id}|${mood}|${paletteId}|${phrase}`), [mood, paletteId, phrase, photo.id])

  useEffect(() => {
    let cancelled = false
    setIsReady(false)

    const render = async () => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return

      const image = new Image()
      image.src = photoPath(photo.slug, 1200)
      await Promise.all([
        image.decode().catch(() => undefined),
        document.fonts?.ready ?? Promise.resolve(),
      ])
      if (cancelled) return

      ctx.clearRect(0, 0, TAG_WIDTH, TAG_HEIGHT)
      ctx.save()
      tagShape(ctx)
      ctx.shadowColor = 'rgba(16, 25, 18, .22)'
      ctx.shadowBlur = 28
      ctx.shadowOffsetY = 12
      ctx.fillStyle = palette.background
      ctx.fill()
      ctx.restore()

      ctx.save()
      tagShape(ctx)
      ctx.clip()

      const cardGradient = ctx.createLinearGradient(0, 20, TAG_WIDTH, TAG_HEIGHT)
      cardGradient.addColorStop(0, 'rgba(255,255,255,.32)')
      cardGradient.addColorStop(0.45, 'rgba(255,255,255,0)')
      cardGradient.addColorStop(1, 'rgba(25,42,29,.09)')
      ctx.fillStyle = cardGradient
      ctx.fillRect(0, 0, TAG_WIDTH, TAG_HEIGHT)

      // Fine engraved grain gives the exported object a tactile paper surface.
      ctx.globalAlpha = 0.08
      ctx.strokeStyle = palette.line
      ctx.lineWidth = 1
      for (let y = 34; y < TAG_HEIGHT - 20; y += 9) {
        ctx.beginPath()
        ctx.moveTo(4, y)
        ctx.lineTo(756, y + 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      ctx.fillStyle = palette.ink
      ctx.font = '600 19px "Manrope Variable", sans-serif'
      ctx.letterSpacing = '4px'
      ctx.fillText('AURORA / VISUAL OBJECT', 64, 170)
      ctx.font = '500 16px "Manrope Variable", sans-serif'
      ctx.textAlign = 'right'
      ctx.fillStyle = palette.line
      ctx.fillText(`NO. ${serial}`, 696, 170)
      ctx.textAlign = 'left'

      const imageX = 58
      const imageY = 206
      const imageWidth = 644
      const imageHeight = 520
      ctx.save()
      roundedRect(ctx, imageX, imageY, imageWidth, imageHeight, 24)
      ctx.clip()
      drawCover(ctx, image, imageX, imageY, imageWidth, imageHeight)
      const photoVeil = ctx.createLinearGradient(0, imageY, 0, imageY + imageHeight)
      photoVeil.addColorStop(0.45, 'rgba(15,30,20,0)')
      photoVeil.addColorStop(1, 'rgba(15,30,20,.52)')
      ctx.fillStyle = photoVeil
      ctx.fillRect(imageX, imageY, imageWidth, imageHeight)
      ctx.restore()

      roundedRect(ctx, imageX, imageY, imageWidth, imageHeight, 24)
      ctx.strokeStyle = 'rgba(255,255,255,.52)'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = '#f7f4e8'
      ctx.font = '500 17px "Manrope Variable", sans-serif'
      ctx.fillText(photo.title.toUpperCase(), 76, 679)
      ctx.font = '400 42px "Instrument Serif", serif'
      ctx.fillText(photo.titleZh, 74, 714)

      ctx.fillStyle = palette.ink
      ctx.font = '400 58px "Instrument Serif", "Noto Serif SC", serif'
      ctx.fillText(`「${phrase}」`, 58, 818)

      ctx.fillStyle = palette.accent
      roundedRect(ctx, 60, 860, 202, 44, 22)
      ctx.fill()
      ctx.fillStyle = palette.ink
      ctx.font = '700 15px "Manrope Variable", sans-serif'
      ctx.letterSpacing = '1.5px'
      ctx.fillText(`${moodData.en} / ${moodData.label}`, 82, 888)

      ctx.letterSpacing = '3px'
      ctx.fillStyle = palette.line
      ctx.font = '600 14px "Manrope Variable", sans-serif'
      ctx.fillText(`FIELD STUDY · ${photo.id.toUpperCase()}`, 62, 956)
      ctx.textAlign = 'right'
      ctx.fillText('AURORA.DIGITAL', 696, 956)
      ctx.textAlign = 'left'
      ctx.letterSpacing = '0px'

      // Specular sweep and the physical eyelet sit above the printed layers.
      const sheen = ctx.createLinearGradient(50, 60, 420, 900)
      sheen.addColorStop(0, 'rgba(255,255,255,.25)')
      sheen.addColorStop(0.28, 'rgba(255,255,255,0)')
      sheen.addColorStop(1, 'rgba(255,255,255,.08)')
      ctx.fillStyle = sheen
      ctx.fillRect(0, 0, TAG_WIDTH, TAG_HEIGHT)
      ctx.restore()

      ctx.save()
      ctx.strokeStyle = palette.line
      ctx.lineWidth = 9
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(380, -12)
      ctx.bezierCurveTo(384, 26, 376, 48, 380, 76)
      ctx.stroke()
      ctx.fillStyle = '#f8f4e9'
      ctx.strokeStyle = palette.ink
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(380, 112, 23, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = palette.line
      ctx.beginPath()
      ctx.arc(380, 112, 11, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      tagShape(ctx)
      ctx.strokeStyle = 'rgba(255,255,255,.5)'
      ctx.lineWidth = 2
      ctx.stroke()
      setIsReady(true)
    }

    void render()
    return () => {
      cancelled = true
    }
  }, [mood, moodData.en, moodData.label, palette, paletteId, phrase, photo.id, photo.slug, photo.title, photo.titleZh, serial])

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas || !isReady) return
    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `aurora-tag-${serial.toLowerCase()}.png`
      anchor.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  return (
    <div className="tag-lab">
      <div className="tag-lab__controls">
        <div className="tag-lab__field">
          <div className="field-label"><span>01</span> 选择画面</div>
          <div className="tag-photo-picker" role="group" aria-label="选择吊牌画面">
            {photos.map((item) => (
              <button
                key={item.id}
                className={item.id === photo.id ? 'is-active' : ''}
                onClick={() => onPhotoChange(item)}
                aria-label={`使用 ${item.titleZh}`}
                aria-pressed={item.id === photo.id}
              >
                <img src={photoPath(item.slug, 640)} alt="" loading="lazy" />
                <span><Check size={14} /></span>
              </button>
            ))}
          </div>
        </div>

        <div className="tag-lab__field">
          <div className="field-label"><span>02</span> 当前情绪</div>
          <div className="choice-row" role="group" aria-label="选择情绪">
            {moods.map((item) => (
              <button key={item.id} className={mood === item.id ? 'is-active' : ''} onClick={() => setMood(item.id)} aria-pressed={mood === item.id}>
                <strong>{item.label}</strong>
                <small>{item.en}</small>
              </button>
            ))}
          </div>
          <p className="choice-note">{moodData.accent}</p>
        </div>

        <div className="tag-lab__field">
          <div className="field-label"><span>03</span> 吊牌色泽</div>
          <div className="palette-row" role="group" aria-label="选择吊牌色泽">
            {tagPalettes.map((item) => (
              <button key={item.id} className={paletteId === item.id ? 'is-active' : ''} onClick={() => setPaletteId(item.id)} aria-pressed={paletteId === item.id}>
                <span style={{ backgroundColor: item.background }}><i style={{ backgroundColor: item.accent }} /></span>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="tag-lab__field">
          <div className="field-label"><span>04</span> 留下一句话</div>
          <div className="phrase-list" role="group" aria-label="选择吊牌短语">
            {tagPhrases.map((item) => (
              <button key={item} className={phrase === item ? 'is-active' : ''} onClick={() => setPhrase(item)} aria-pressed={phrase === item}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="tag-lab__result">
        <div className="tag-preview">
          <div className="tag-preview__pin" aria-hidden="true" />
          <canvas
            ref={canvasRef}
            width={TAG_WIDTH}
            height={TAG_HEIGHT}
            role="img"
            aria-label={`Aurora 视觉吊牌：${photo.titleZh}，${moodData.label}，${phrase}，编号 ${serial}`}
          />
          <div className="tag-preview__meta">
            <span><ImageIcon size={15} /> 760 × 1040 px</span>
            <span>{serial}</span>
          </div>
        </div>
        <button className="button button--dark tag-download" onClick={download} disabled={!isReady}>
          <Download size={18} strokeWidth={1.7} />
          {isReady ? '保存视觉吊牌 · PNG' : '正在显影…'}
        </button>
        <p className="tag-lab__fine">所有生成均在浏览器本地完成。同一组选择会得到相同编号。</p>
      </div>
    </div>
  )
}
