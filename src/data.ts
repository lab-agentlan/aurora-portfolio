export type StudyPhoto = {
  id: string
  slug: string
  title: string
  titleZh: string
  alt: string
  maxWidth: 640 | 1200 | 2000
  folder?: 'photos' | 'sphere'
  position?: string
  note: string
  poem: string
  color: string
}

export type StudySeries = {
  id: string
  index: string
  title: string
  titleZh: string
  statement: string
  keywords: string[]
  palette: string[]
  photos: StudyPhoto[]
}

export const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const photoPath = (slug: string, width: 640 | 1200 | 2000, folder: StudyPhoto['folder'] = 'photos') =>
  publicAsset(`assets/${folder}/${slug}-${width}.webp`)

export const photoSrcSet = (photo: StudyPhoto) => {
  const widths: Array<640 | 1200 | 2000> = photo.maxWidth === 640 ? [640] : photo.maxWidth === 1200 ? [640, 1200] : [640, 1200, 2000]
  return widths.map((width) => `${photoPath(photo.slug, width, photo.folder)} ${width}w`).join(', ')
}

const photos = {
  mountainSolstice: {
    id: 'mountain-solstice',
    slug: 'mountain-solstice',
    title: 'Mountain Solstice',
    titleZh: '山巅日轮',
    alt: '低悬的太阳照亮层叠山脉与深绿色森林',
    maxWidth: 2000,
    position: '50% 48%',
    note: '光线越过山脊，轮廓因此变得安静而清晰。',
    poem: '日光落下时，群山学会了安静。',
    color: '#b8c8a4',
  },
  snowlinePines: {
    id: 'snowline-pines',
    slug: 'snowline-pines',
    title: 'Snowline Whispers',
    titleZh: '雪线低语',
    alt: '冷杉剪影前方是明亮的雪峰与蓝天',
    maxWidth: 2000,
    position: '50% 56%',
    note: '近景的树与远处的雪，在同一束日光里形成尺度差。',
    poem: '雪在远处，松林替它守住回声。',
    color: '#b6cfd0',
  },
  valleyHiker: {
    id: 'valley-hiker',
    slug: 'valley-hiker',
    title: 'A Distant Walker',
    titleZh: '远行者',
    alt: '一位渺小的背影走向雪山谷地',
    maxWidth: 2000,
    position: '50% 60%',
    note: '人物退到远处，成为画面与自然之间的比例尺。',
    poem: '人走得很远，山谷却仍记得脚步。',
    color: '#d7c588',
  },
  forestLight: {
    id: 'forest-light',
    slug: 'forest-light',
    title: 'Forest Frequency',
    titleZh: '林间频率',
    alt: '逆光穿过树冠，在木栏前落下一名行者的剪影',
    maxWidth: 2000,
    position: '50% 52%',
    note: '叶片的缝隙把阳光翻译成一种可视的呼吸。',
    poem: '光穿过叶隙，替清晨写下第一行。',
    color: '#d8d88e',
  },
  glassThreshold: {
    id: 'glass-threshold',
    slug: 'glass-threshold',
    title: 'Glass Threshold',
    titleZh: '玻璃阈限',
    alt: '一个大窗格和静立其前的人影剪影',
    maxWidth: 2000,
    position: '50% 52%',
    note: '窗格把风景切开，也把观看者放进结构之中。',
    poem: '玻璃分开世界，又把目光轻轻连起。',
    color: '#9ebfc0',
  },
  openHorizon: {
    id: 'open-horizon',
    slug: 'open-horizon',
    title: 'Open Horizon',
    titleZh: '无界地平线',
    alt: '广阔荒地尽头，一个张开双臂的远方身影',
    maxWidth: 2000,
    position: '50% 46%',
    note: '横向展开的天空给身体留出更多想象空间。',
    poem: '天空没有边界，张开的手先抵达远方。',
    color: '#cbb997',
  },
  meadowStill: {
    id: 'meadow-still',
    slug: 'meadow-still',
    title: 'Meadow Stillness',
    titleZh: '草甸静止',
    alt: '起伏的绿色草甸上散落着树冠浓密的树',
    maxWidth: 2000,
    position: '50% 52%',
    note: '重复的绿色被云的阴影分出柔软的层次。',
    poem: '风从草尖经过，把时间染成绿色。',
    color: '#b9d18e',
  },
  greenDrift: {
    id: 'green-drift',
    slug: 'green-drift',
    title: 'Green Drift',
    titleZh: '绿意漂流',
    alt: '开阔草坡与低低的云层，远处森林沿山势延伸',
    maxWidth: 2000,
    position: '50% 56%',
    note: '视线从草尖缓慢上升，最后停在云与山的边界。',
    poem: '山野缓缓起伏，像一次很长的呼吸。',
    color: '#a9c995',
  },
  sunCamp: {
    id: 'sun-camp',
    slug: 'sun-camp',
    title: 'Sun Camp',
    titleZh: '日光营地',
    alt: '太阳落在山脊上，一顶帐篷停在逆光草坡',
    maxWidth: 2000,
    position: '50% 50%',
    note: '温度来自一束很长的光，以及草地上短暂的停留。',
    poem: '太阳停在帐篷上，白昼便有了归处。',
    color: '#e2c982',
  },
  paleHorizon: {
    id: 'pale-horizon',
    slug: 'pale-horizon',
    title: 'Pale Horizon',
    titleZh: '苍白之境',
    alt: '灰蓝色天空下的浅色荒原与远处朦胧地平线',
    maxWidth: 2000,
    position: '50% 52%',
    note: '低饱和度的地貌像被雾气擦去了一半。',
    poem: '雾藏起远方，只留下一道浅蓝。',
    color: '#c8d3d0',
  },
  lakeMirror: {
    id: 'lake-mirror',
    slug: 'lake-mirror',
    title: 'Lake Mirror',
    titleZh: '湖面映照',
    alt: '静湖倒映群山，近处粉色野花与枝叶框住画面',
    maxWidth: 2000,
    position: '50% 54%',
    note: '山与云的倒影让上下两个空间彼此接近。',
    poem: '湖映着山，也接住一小片落云。',
    color: '#a9bab5',
  },
  riverBend: {
    id: 'river-bend',
    slug: 'river-bend',
    title: 'River Bend',
    titleZh: '河谷转弯',
    alt: '绿色峡谷之间，河流绕着白色游船缓缓转弯',
    maxWidth: 2000,
    position: '50% 52%',
    note: '峡谷的硬边与流动水面的柔和弧线彼此牵引。',
    poem: '河流绕过群山，把旅程弯成一首歌。',
    color: '#c7d19a',
  },
  ridgeWitness: {
    id: 'ridge-witness',
    slug: 'ridge-witness',
    title: 'Ridge Witness',
    titleZh: '山脊见证',
    alt: '一个背对镜头的旅人伏在栏杆上观看群山',
    maxWidth: 2000,
    position: '50% 46%',
    note: '背影让观看成为动作，也为风景保留主观视角。',
    poem: '站在山前，沉默也有辽阔的形状。',
    color: '#9db5a5',
  },
  rooftopDusk: {
    id: 'rooftop-dusk',
    slug: 'rooftop-dusk',
    title: 'Rooftop Dusk',
    titleZh: '屋脊黄昏',
    alt: '暮色中反光的水面与远处层叠的传统屋脊',
    maxWidth: 1200,
    position: '50% 54%',
    note: '熟悉的屋檐在逆光里变成一组轻盈的剪影。',
    poem: '屋檐沉入暮色，灯火替黄昏说话。',
    color: '#c9c3a4',
  },
} satisfies Record<string, StudyPhoto>

export const series: StudySeries[] = [
  {
    id: 'terra',
    index: '01',
    title: 'Terra / Field Notes',
    titleZh: '山野来信',
    statement:
      '从山脊、草甸与远处行人的尺度关系出发，收集自然如何用光线、雾气和重复的绿色塑造情绪。',
    keywords: ['自然尺度', '逆光', '距离'],
    palette: ['#b8c8a4', '#d8d88e', '#66805d', '#e9e5d5'],
    photos: [
      photos.mountainSolstice,
      photos.snowlinePines,
      photos.valleyHiker,
      photos.meadowStill,
      photos.greenDrift,
    ],
  },
  {
    id: 'tide',
    index: '02',
    title: 'Tide / Soft Reflections',
    titleZh: '水光之间',
    statement:
      '观察水面、雾气与低饱和地貌如何消解边界。它们提供一种安静的运动感，适合转化为流动的文字、粒子与界面节奏。',
    keywords: ['反射', '流动性', '留白'],
    palette: ['#c8d3d0', '#8ba9aa', '#b6c58c', '#f1e6c3'],
    photos: [photos.lakeMirror, photos.paleHorizon, photos.riverBend, photos.rooftopDusk],
  },
  {
    id: 'passage',
    index: '03',
    title: 'Passage / Human Traces',
    titleZh: '漫游切片',
    statement:
      '背影、窗框与远方身体提供不依赖面孔的人物线索。以空间中的距离和姿态，寻找数字角色与真实环境相遇的方式。',
    keywords: ['背影', '阈限', '轨迹'],
    palette: ['#9ebfc0', '#d8d88e', '#cbb997', '#526552'],
    photos: [
      photos.glassThreshold,
      photos.forestLight,
      photos.openHorizon,
      photos.sunCamp,
      photos.ridgeWitness,
    ],
  },
]

export const domePhotos: StudyPhoto[] = [
  photos.mountainSolstice,
  photos.lakeMirror,
  photos.greenDrift,
  photos.glassThreshold,
  photos.riverBend,
  photos.sunCamp,
  photos.snowlinePines,
  photos.paleHorizon,
]

export const moods = [
  { id: 'serene', label: '静谧', en: 'SERENE', accent: '保持轻盈的观察' },
  { id: 'lucid', label: '澄明', en: 'LUCID', accent: '让感知变得清晰' },
  { id: 'wild', label: '漫游', en: 'UNTAMED', accent: '向未知多走一步' },
] as const

export const tagPalettes = [
  { id: 'pistachio', label: '晨雾绿', background: '#dcebc8', ink: '#183022', accent: '#f2d67f', line: '#71866d' },
  { id: 'butter', label: '奶油黄', background: '#f3e1a5', ink: '#26301f', accent: '#b7d693', line: '#89784a' },
  { id: 'mist', label: '月白', background: '#e8eee9', ink: '#1f3436', accent: '#9fc8bd', line: '#728486' },
] as const

export const tagPhrases = ['微光正在发生', '向野而行', '让感知漂浮', '在边界相遇'] as const

export type MoodId = (typeof moods)[number]['id']
export type PaletteId = (typeof tagPalettes)[number]['id']
