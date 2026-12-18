import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Braces,
  CircleDot,
  Mail,
  Menu,
  MoveRight,
  Sparkles,
  X,
} from 'lucide-react'
import { Dome } from './components/Dome'
import { ImageSphere } from './components/ImageSphere'
import { Lightbox } from './components/Lightbox'
import { PhotoImage } from './components/PhotoImage'
import { TagLab } from './components/TagLab'
import { domePhotos, publicAsset, series, type StudyPhoto } from './data'

const navItems = [
  { id: 'about', index: '01', label: '角色介绍' },
  { id: 'studies', index: '02', label: '作品案例' },
  { id: 'experience', index: '03', label: '互动体验' },
  { id: 'contact', index: '04', label: '联系方式' },
]

const tickerItems = ['DIGITAL HUMAN', 'AI VISUAL DESIGN', 'MOTION & IDENTITY', 'NATURE AS SIGNAL', 'AURORA / 2026']

function useClock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(time)
}

function Hero({ onEnterDome }: { onEnterDome: () => void }) {
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const clock = useClock()

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const desktopQuery = window.matchMedia('(min-width: 900px)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const canPlay = motionQuery.matches && desktopQuery.matches && !connection?.saveData && !connection?.effectiveType?.includes('2g')
    if (!canPlay) return

    const timer = window.setTimeout(() => setShouldLoadVideo(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    const hero = heroRef.current
    if (!video || !hero) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => undefined)
      else video.pause()
    }, { threshold: 0.08 })
    observer.observe(hero)
    const onVisibility = () => {
      if (document.hidden) video.pause()
      else if (!hero.getBoundingClientRect().bottom || hero.getBoundingClientRect().bottom > 0) void video.play().catch(() => undefined)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [shouldLoadVideo])

  return (
    <section className="hero" id="hero" ref={heroRef} aria-labelledby="hero-title">
      <div className="hero__media" aria-hidden="true">
        <img className="hero__poster" src={publicAsset('assets/photos/hero-poster.jpg')} alt="" fetchPriority="high" />
        {shouldLoadVideo && (
          <video
            ref={videoRef}
            className={videoReady ? 'is-ready' : ''}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={publicAsset('assets/photos/hero-poster.jpg')}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoReady(false)}
          >
            <source src={publicAsset('assets/media/aurora-reel.mp4')} type="video/mp4" />
          </video>
        )}
      </div>
      <div className="hero__wash" aria-hidden="true" />
      <div className="hero__grain" aria-hidden="true" />

      <div className="hero__content shell">
        <div className="hero__overline" data-reveal>
          <span><CircleDot size={14} /> SIGNAL 001 — ONLINE</span>
          <span>31.23° N / 121.47° E</span>
        </div>

        <div className="hero__title-wrap">
          <p className="hero__kicker" data-reveal>一个从自然感知中生长的数字存在</p>
          <h1 id="hero-title" className="hero__title" data-reveal>
            <span>Aurora</span>
            <sup>©2026</sup>
          </h1>
        </div>

        <div className="hero__bottom">
          <div className="hero__identity" data-reveal>
            <p>Digital-Human IP <i /> AI Visual Designer</p>
            <span>数字人 IP · AI 视觉设计师</span>
          </div>

          <aside className="hero-status glass-panel" data-reveal aria-label="Aurora 当前视觉状态">
            <div className="hero-status__top">
              <div className="signal-orb" aria-hidden="true"><span /></div>
              <div>
                <small>AURORA / LIVE SIGNAL</small>
                <strong>感知在线</strong>
              </div>
              <span className="hero-status__index">A–01</span>
            </div>
            <div className="hero-status__grid">
              <div><small>MODE</small><span>CREATIVE</span></div>
              <div><small>LOCAL TIME</small><span>{clock} CST</span></div>
              <div><small>FOCUS</small><span>IMAGE · MOTION</span></div>
              <div><small>STATUS</small><span className="status-open">OPEN TO IDEAS</span></div>
            </div>
            <div className="hero-status__wave" aria-hidden="true">
              {Array.from({ length: 28 }).map((_, index) => <i key={index} />)}
            </div>
          </aside>
        </div>

        <div className="hero__actions" data-reveal>
          <a className="button button--light" href="#studies">
            进入视觉宇宙 <ArrowDown size={17} />
          </a>
          <button className="button button--glass" onClick={onEnterDome}>
            <Sparkles size={16} /> 打开穹顶
          </button>
        </div>
      </div>
      <div className="hero__side-note" aria-hidden="true">A PERSONA BETWEEN IMAGE & IMAGINATION</div>
    </section>
  )
}

function Ticker() {
  const track = [...tickerItems, ...tickerItems]
  return (
    <div className="ticker" aria-label="Aurora 创作关键词">
      <div className="ticker__track">
        {track.map((item, index) => (
          <span key={`${item}-${index}`} aria-hidden={index >= tickerItems.length}>
            {item}<Asterisk size={22} strokeWidth={1.3} />
          </span>
        ))}
      </div>
    </div>
  )
}

function Introduction() {
  const archPhoto = series[2].photos[4]
  const meadowPhoto = series[0].photos[3]
  return (
    <section className="intro section shell" id="about" aria-labelledby="intro-title">
      <div className="section-label" data-reveal><span>01</span><p>THE CHARACTER</p></div>
      <div className="intro__layout">
        <div className="intro__visual" data-reveal>
          <div className="intro__arch">
            <PhotoImage photo={archPhoto} width={1200} sizes="(max-width: 800px) 88vw, 36vw" />
            <div className="intro__arch-index"><span>HUMAN TRACE</span><b>03 / 05</b></div>
          </div>
          <div className="intro__float glass-panel">
            <PhotoImage photo={meadowPhoto} width={640} sizes="160px" />
            <div><small>OBSERVATION</small><strong>Green is a frequency.</strong><span>绿色是一种频率</span></div>
          </div>
          <div className="intro__orbit" aria-hidden="true"><i /><i /><span>A</span></div>
        </div>

        <div className="intro__copy">
          <p className="eyebrow" data-reveal>AURORA IS A STUDY IN BECOMING</p>
          <h2 id="intro-title" data-reveal>在真实风景里，<br />采集一种<em>尚未发生</em>的感知。</h2>
          <div className="intro__body">
            <p data-reveal>Aurora 是一个游走于自然意象与数字感知之间的视觉人格。她的语言来自山间逆光、水面留白、远行者留下的尺度感。</p>
            <p data-reveal>这里展示的不是商业项目清单，而是一份持续生长的灵感档案：把真实影像转译为色彩、节奏与未来的视觉身份。</p>
          </div>
          <div className="intro__coordinates" data-reveal>
            <div><small>CORE MEDIUM</small><span>IMAGE / MOTION / PERSONA</span></div>
            <div><small>WORKING PRINCIPLE</small><span>OBSERVE → ABSTRACT → BREATHE</span></div>
          </div>
          <a className="text-link" href="#studies" data-reveal>继续阅读灵感采样 <ArrowRight size={17} /></a>
        </div>
      </div>
    </section>
  )
}

type LightboxState = { seriesIndex: number; photoIndex: number }

function Studies({ onOpen }: { onOpen: (state: LightboxState) => void }) {
  return (
    <section className="studies section" id="studies" aria-labelledby="studies-title">
      <div className="shell">
        <div className="section-label" data-reveal><span>02</span><p>CURATED FIELD STUDIES</p></div>
        <div className="studies__heading">
          <h2 id="studies-title" data-reveal>灵感采样<span>.</span></h2>
          <div data-reveal>
            <p>三组从旅行摄影中重新编排的视觉研究。</p>
            <span>点击任意画面，进入完整观看。</span>
          </div>
        </div>

        <div className="study-list">
          {series.map((item, seriesIndex) => (
            <article className={`study-study study-study--${item.id}`} key={item.id}>
              <header className="study-study__header" data-reveal>
                <div className="study-study__number"><span>{item.index}</span><i /></div>
                <div className="study-study__title">
                  <p>{item.title}</p>
                  <h3>{item.titleZh}</h3>
                </div>
                <p className="study-study__statement">{item.statement}</p>
                <div className="study-study__keywords">
                  {item.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}
                </div>
              </header>

              <div className="study-mosaic" data-reveal>
                {item.photos.map((photo, photoIndex) => (
                  <button
                    className="study-photo"
                    key={photo.id}
                    onClick={() => onOpen({ seriesIndex, photoIndex })}
                    aria-label={`打开 ${item.titleZh} 中的 ${photo.titleZh}`}
                  >
                    <PhotoImage
                      photo={photo}
                      width={1200}
                      sizes="(max-width: 800px) 92vw, 60vw"
                    />
                    <span className="study-photo__shade" aria-hidden="true" />
                    <span className="study-photo__top" aria-hidden="true">
                      <small>{item.index}.{String(photoIndex + 1).padStart(2, '0')}</small>
                      <ArrowUpRight size={20} strokeWidth={1.5} />
                    </span>
                    <span className="study-photo__caption" aria-hidden="true">
                      <strong>{photo.titleZh}</strong>
                      <small>{photo.title}</small>
                    </span>
                  </button>
                ))}
              </div>

              <footer className="study-study__footer" data-reveal>
                <div className="palette-swatch" aria-label="本组色彩提取">
                  <small>COLOR EXTRACT</small>
                  <div>{item.palette.map((color) => <i key={color} style={{ backgroundColor: color }} title={color} />)}</div>
                </div>
                <button className="text-link" onClick={() => onOpen({ seriesIndex, photoIndex: 0 })}>
                  展开 {item.photos.length} 张采样 <MoveRight size={17} />
                </button>
              </footer>
            </article>
          ))}
        </div>
        <p className="studies__disclaimer" data-reveal>FIELD NOTES / 以上内容为基于原始摄影进行编排的灵感研究，所称“作品”不指向商业委托或 AI 生成成果。</p>
      </div>
    </section>
  )
}

function DomeSection({ photo, onPhotoChange }: { photo: StudyPhoto; onPhotoChange: (photo: StudyPhoto) => void }) {
  return (
    <section className="dome-section section" id="experience" aria-labelledby="dome-title">
      <div className="shell">
        <div className="section-label section-label--dark" data-reveal><span>03</span><p>INTERACTIVE DOME</p></div>
        <div className="dome-section__heading">
          <div>
            <p className="eyebrow" data-reveal>ENTER THE AURORA DOME</p>
            <h2 id="dome-title" data-reveal>把视线放进<br /><em>一座穹顶。</em></h2>
          </div>
          <p data-reveal>八幅真实画面悬浮在弧形空间里。选择感兴趣的一幅，让整个穹顶为你转向新的光线、色彩与叙述。</p>
        </div>
        <div data-reveal>
          <Dome photos={domePhotos} activeId={photo.id} onPhotoChange={onPhotoChange} />
        </div>
      </div>
    </section>
  )
}

function TagSection({ photo, onPhotoChange }: { photo: StudyPhoto; onPhotoChange: (photo: StudyPhoto) => void }) {
  return (
    <section className="tag-section section" aria-labelledby="tag-title">
      <div className="shell">
        <div className="section-label" data-reveal><span>03.2</span><p>AURORA OBJECT LAB</p></div>
        <div className="tag-section__heading">
          <div>
            <p className="eyebrow" data-reveal>MAKE THE FEELING TANGIBLE</p>
            <h2 id="tag-title" data-reveal>领取一枚<br /><em>Aurora 视觉吊牌。</em></h2>
          </div>
          <p data-reveal>把穹顶里的画面继续带到这里。选择此刻的情绪、色泽与一句话，生成并保存一张只属于这次感知的数字收藏。</p>
        </div>
        <div data-reveal>
          <TagLab photos={domePhotos} photo={photo} onPhotoChange={onPhotoChange} />
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const mail = 'hello@aurora.digital'
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact__orb contact__orb--one" aria-hidden="true" />
      <div className="contact__orb contact__orb--two" aria-hidden="true" />
      <div className="shell contact__inner">
        <div className="section-label section-label--dark" data-reveal><span>04</span><p>OPEN CHANNEL</p></div>
        <div className="contact__main">
          <p className="eyebrow" data-reveal>HAVE A SIGNAL TO SHARE?</p>
          <h2 id="contact-title" data-reveal>一起创造<br /><em>下一种看见。</em></h2>
          <a className="contact__mail" href={`mailto:${mail}?subject=${encodeURIComponent('与 Aurora 的一次视觉对话')}&body=${encodeURIComponent('你好 Aurora，\n\n我想和你聊聊这个想法：\n\n')}`} data-reveal>
            <span><Mail size={22} strokeWidth={1.5} /> {mail}</span>
            <ArrowUpRight size={52} strokeWidth={1} />
          </a>
        </div>
        <div className="contact__notes" data-reveal>
          <span>COLLABORATION</span>
          <p>数字人视觉设定 · AI 影像实验 · 动态视觉 · 品牌人格叙事</p>
          <small>按钮将打开你的邮件客户端。当前邮箱为作品集演示地址。</small>
        </div>
      </div>
      <footer className="footer shell">
        <div className="footer__brand"><Braces size={19} /><span>Aurora</span></div>
        <p>Built between nature, image & imagination.</p>
        <div><span>© 2026 AURORA</span><a href="#top">BACK TO TOP ↑</a></div>
      </footer>
    </section>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const [selectedPhoto, setSelectedPhoto] = useState<StudyPhoto>(domePhotos[0])

  const closeLightbox = useCallback(() => setLightbox(null), [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const sections = [...navItems.map((item) => document.getElementById(item.id)), document.getElementById('experience')].filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible?.target.id) setActiveSection(visible.target.id)
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.15, 0.35] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const scrollToDome = () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const currentLightbox = lightbox ? series[lightbox.seriesIndex] : null

  return (
    <div className="site">
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}>
        <a className="brand" href="#top" aria-label="Aurora 首页">
          <span className="brand__mark">A<i /></span>
          <span className="brand__name">AURORA<small>DIGITAL PERSONA</small></span>
        </a>

        <nav className="desktop-nav" aria-label="主要导航">
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} className={activeSection === item.id ? 'is-active' : ''}>
              <small>{item.index}</small><span>{item.label}</span>
            </a>
          ))}
        </nav>

        <a className="header-contact" href="#contact"><span>LET’S TALK</span><ArrowUpRight size={17} /></a>
        <button className="menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? '关闭菜单' : '打开菜单'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className="mobile-menu" aria-hidden={!menuOpen}>
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>
              <small>{item.index}</small><span>{item.label}</span><ArrowRight size={20} />
            </a>
          ))}
          <p>Digital-Human IP · AI Designer</p>
        </div>
      </header>

      <main>
        <ImageSphere />
        <Hero onEnterDome={scrollToDome} />
        <Ticker />
        <Introduction />
        <Studies onOpen={setLightbox} />
        <DomeSection photo={selectedPhoto} onPhotoChange={setSelectedPhoto} />
        <TagSection photo={selectedPhoto} onPhotoChange={setSelectedPhoto} />
        <Contact />
      </main>

      {lightbox && currentLightbox && (
        <Lightbox
          photos={currentLightbox.photos}
          index={lightbox.photoIndex}
          onChange={(photoIndex) => setLightbox({ ...lightbox, photoIndex })}
          onClose={closeLightbox}
          seriesTitle={`${currentLightbox.index} / ${currentLightbox.titleZh}`}
        />
      )}
    </div>
  )
}
