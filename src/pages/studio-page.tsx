import {
  ArrowLeft,
  Box,
  Clock,
  Cpu,
  Film,
  History,
  ImageIcon,
  Loader2,
  MessageCircle,
  Monitor,
  Palette,
  Pause,
  Play,
  RotateCw,
  Search,
  Settings2,
  Sparkles,
  Sun,
  User,
  Wand2,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { FormEvent, ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { PreferenceControls } from '@/components/preference-controls'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePreferences, type Locale } from '@/lib/preferences'
import { cn } from '@/lib/utils'

type GenerationMode = 'image' | 'video' | 'avatar'

type HistoryItem = {
  id: string
  mode: GenerationMode
  url: string
  prompt: string
  timestamp: Date
}

type StudioCopy = {
  appName: string
  home: string
  title: string
  subtitle: string
  prompt: string
  promptPlaceholder: Record<GenerationMode, string>
  suggestions: string
  advanced: string
  negativePrompt: string
  negativePlaceholder: string
  style: string
  background: string
  lighting: string
  pose: string
  ratio: string
  model: string
  resolution: string
  seed: string
  steps: string
  generate: Record<GenerationMode, string>
  generating: Record<GenerationMode, string[]>
  history: string
  searchHistory: string
  emptyHistory: string
  preview: string
  previewHint: string
  latest: string
  ready: string
  justNow: string
  minutesAgo: string
  hoursAgo: string
  openSettings: string
  play: string
  pause: string
  rotate: string
  stopRotate: string
  modes: Record<GenerationMode, string>
}

const studioCopy: Record<Locale, StudioCopy> = {
  zh: {
    appName: '一念成像 Studio',
    home: '首页',
    title: '创作工作台',
    subtitle: '把提示词、风格和输出预览放在同一个安静空间里。',
    prompt: '提示词',
    promptPlaceholder: {
      image: '专业人像，青绿色背景，柔和棚拍光，细腻肤质，电影感构图',
      video: '人物在城市夜色中慢慢转身，柔和霓虹，浅景深，电影镜头',
      avatar: '写实 3D 头像，干净布光，精致面部细节，适合社交资料',
    },
    suggestions: '灵感建议',
    advanced: '高级参数',
    negativePrompt: '反向提示词',
    negativePlaceholder: '模糊、低清、变形、过曝、杂乱背景',
    style: '风格',
    background: '背景',
    lighting: '光线',
    pose: '姿态',
    ratio: '比例',
    model: '模型',
    resolution: '分辨率',
    seed: '种子',
    steps: '步数',
    generate: {
      image: '生成图片',
      video: '生成视频',
      avatar: '生成 3D 头像',
    },
    generating: {
      image: ['理解画面语义', '铺设色彩与构图', '补齐最后的细节'],
      video: ['拆解镜头节奏', '生成关键帧', '渲染动态预览'],
      avatar: ['建立头部结构', '贴合材质与光照', '整理可用预览'],
    },
    history: '生成历史',
    searchHistory: '搜索提示词',
    emptyHistory: '还没有匹配的作品',
    preview: '生成预览',
    previewHint: '提交后会在这里看到最新结果。',
    latest: '最新作品',
    ready: '准备生成',
    justNow: '刚刚',
    minutesAgo: '分钟前',
    hoursAgo: '小时前',
    openSettings: '返回参数',
    play: '播放',
    pause: '暂停',
    rotate: '旋转',
    stopRotate: '停止旋转',
    modes: {
      image: '图片',
      video: '视频',
      avatar: '3D 头像',
    },
  },
  en: {
    appName: 'Mind to Image Studio',
    home: 'Home',
    title: 'Creation workspace',
    subtitle: 'Prompts, style controls, and previews share one calm working surface.',
    prompt: 'Prompt',
    promptPlaceholder: {
      image: 'Professional portrait, teal background, soft studio light, refined skin detail',
      video: 'A person turns slowly in a neon city night, shallow depth of field, cinematic lens',
      avatar: 'Realistic 3D profile avatar, clean lighting, detailed facial features',
    },
    suggestions: 'Prompt ideas',
    advanced: 'Advanced settings',
    negativePrompt: 'Negative prompt',
    negativePlaceholder: 'blurry, low quality, warped, overexposed, cluttered background',
    style: 'Style',
    background: 'Background',
    lighting: 'Lighting',
    pose: 'Pose',
    ratio: 'Ratio',
    model: 'Model',
    resolution: 'Resolution',
    seed: 'Seed',
    steps: 'Steps',
    generate: {
      image: 'Generate image',
      video: 'Generate video',
      avatar: 'Generate 3D avatar',
    },
    generating: {
      image: ['Reading visual intent', 'Laying color and composition', 'Resolving final details'],
      video: ['Planning camera rhythm', 'Generating keyframes', 'Rendering motion preview'],
      avatar: ['Building head structure', 'Applying materials and light', 'Preparing preview'],
    },
    history: 'Generation history',
    searchHistory: 'Search prompts',
    emptyHistory: 'No matching work yet',
    preview: 'Generation preview',
    previewHint: 'Your latest result will appear here after generation.',
    latest: 'Latest work',
    ready: 'Ready to generate',
    justNow: 'Just now',
    minutesAgo: 'm ago',
    hoursAgo: 'h ago',
    openSettings: 'Back to settings',
    play: 'Play',
    pause: 'Pause',
    rotate: 'Rotate',
    stopRotate: 'Stop rotation',
    modes: {
      image: 'Image',
      video: 'Video',
      avatar: '3D avatar',
    },
  },
}

const modeIcons = {
  image: ImageIcon,
  video: Film,
  avatar: Box,
}

const suggestions: Record<GenerationMode, Record<Locale, string[]>> = {
  image: {
    zh: ['青绿色背景的专业头像', '暖光下的艺术肖像', '自然窗光里的半身照'],
    en: ['Professional headshot on a teal background', 'Art portrait in warm light', 'Half-body portrait in window light'],
  },
  video: {
    zh: ['城市夜色慢动作转身', '棚拍中轻微表情变化', '产品感短镜头人物开场'],
    en: ['Slow turn in a city night scene', 'Subtle expression change in studio', 'Product-style opening shot'],
  },
  avatar: {
    zh: ['写实职业 3D 头像', '轻风格化卡通角色', '精致材质的头像半身像'],
    en: ['Realistic professional 3D avatar', 'Lightly stylized character', 'Detailed material bust portrait'],
  },
}

const styleOptions = ['Editorial', 'Cinematic', 'Studio', 'Natural']
const backgroundOptions = ['Studio', 'Mint', 'Warm gradient', 'City']
const lightingOptions = ['Softbox', 'Window light', 'Rim light', 'Golden hour']
const poseOptions = ['Profile', 'Front', 'Three-quarter', 'Dynamic']
const ratioOptions = ['1:1', '4:5', '16:9', '9:16']
const modelOptions: Record<GenerationMode, string[]> = {
  image: ['Stable Diffusion XL', 'DALL-E 3', 'Imagen', 'Midjourney'],
  video: ['Runway Gen-2', 'Pika', 'Sora', 'Luma'],
  avatar: ['DreamShaper 3D', 'Meshy', 'Luma', '3D Diffusion'],
}
const resolutionOptions: Record<GenerationMode, string[]> = {
  image: ['1024 x 1024', '1536 x 1536', '1024 x 1280'],
  video: ['1024 x 576', '1280 x 720', '720 x 1280'],
  avatar: ['1024 x 1024', '2048 x 2048', '1024 x 1280'],
}

const previewImages: Record<GenerationMode, string[]> = {
  image: [
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1400&auto=format&fit=crop&q=85',
    'https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?w=1400&auto=format&fit=crop&q=85',
  ],
  video: [
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1400&auto=format&fit=crop&q=85',
    'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1400&auto=format&fit=crop&q=85',
  ],
  avatar: [
    'https://images.unsplash.com/photo-1635776063328-153b13e3c245?w=1400&auto=format&fit=crop&q=85',
    'https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=1400&auto=format&fit=crop&q=85',
  ],
}

const initialHistory: HistoryItem[] = [
  {
    id: '1',
    mode: 'image',
    url: previewImages.image[0],
    prompt: 'Professional portrait with teal background and soft studio lighting',
    timestamp: new Date(Date.now() - 1000 * 60 * 6),
  },
  {
    id: '2',
    mode: 'avatar',
    url: previewImages.avatar[0],
    prompt: 'Realistic 3D avatar with clean lighting and detailed facial material',
    timestamp: new Date(Date.now() - 1000 * 60 * 42),
  },
]

function formatDate(date: Date, copy: StudioCopy) {
  const diffMins = Math.round((Date.now() - date.getTime()) / 60000)

  if (diffMins < 1) {
    return copy.justNow
  }

  if (diffMins < 60) {
    return copy.minutesAgo === 'm ago' ? `${diffMins}${copy.minutesAgo}` : `${diffMins} ${copy.minutesAgo}`
  }

  const hours = Math.floor(diffMins / 60)
  return copy.hoursAgo === 'h ago' ? `${hours}${copy.hoursAgo}` : `${hours} ${copy.hoursAgo}`
}

function FieldShell({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Palette
  label: string
  children: ReactNode
}) {
  return (
    <label className="space-y-2">
      <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      {children}
    </label>
  )
}

function StudioSelect({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (value: string) => void
  options: string[]
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm shadow-black/5 outline-none transition-shadow focus:border-ring focus:ring-[3px] focus:ring-ring/20"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

export function StudioPage() {
  const { locale } = usePreferences()
  const copy = studioCopy[locale]
  const [mode, setMode] = useState<GenerationMode>('image')
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState(copy.negativePlaceholder)
  const [style, setStyle] = useState(styleOptions[1])
  const [background, setBackground] = useState(backgroundOptions[1])
  const [lighting, setLighting] = useState(lightingOptions[0])
  const [pose, setPose] = useState(poseOptions[2])
  const [ratio, setRatio] = useState(ratioOptions[1])
  const [model, setModel] = useState(modelOptions.image[0])
  const [resolution, setResolution] = useState(resolutionOptions.image[0])
  const [seed, setSeed] = useState(248016)
  const [steps, setSteps] = useState(34)
  const [advanced, setAdvanced] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [loadingTextIndex, setLoadingTextIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRotating, setIsRotating] = useState(false)
  const [selectedId, setSelectedId] = useState(initialHistory[0].id)
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(initialHistory)
  const loadingTexts = copy.generating[mode]

  useEffect(() => {
    if (!isLoading) {
      return
    }

    const progressTimer = window.setInterval(() => {
      setProgress((current) => Math.min(96, current + (mode === 'image' ? 4 : mode === 'video' ? 2 : 2.6)))
    }, 120)
    const textTimer = window.setInterval(() => {
      setLoadingTextIndex((current) => (current + 1) % loadingTexts.length)
    }, 1200)

    return () => {
      window.clearInterval(progressTimer)
      window.clearInterval(textTimer)
    }
  }, [isLoading, loadingTexts.length, mode])

  const filteredHistory = useMemo(
    () =>
      historyItems.filter((item) =>
        item.prompt.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()),
      ),
    [historyItems, searchQuery],
  )

  const currentItem = historyItems.find((item) => item.id === selectedId) ?? historyItems[0]

  const handleModeChange = (nextMode: GenerationMode) => {
    setMode(nextMode)
    setModel(modelOptions[nextMode][0])
    setResolution(resolutionOptions[nextMode][0])
    setIsPlaying(false)
    setIsRotating(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProgress(0)
    setLoadingTextIndex(0)
    setIsLoading(true)

    await new Promise((resolve) => window.setTimeout(resolve, mode === 'image' ? 1700 : mode === 'video' ? 2300 : 2100))

    const nextItem = {
      id: Date.now().toString(),
      mode,
      url: previewImages[mode][historyItems.length % previewImages[mode].length],
      prompt: prompt.trim() || copy.promptPlaceholder[mode],
      timestamp: new Date(),
    }

    setHistoryItems((items) => [nextItem, ...items])
    setSelectedId(nextItem.id)
    setProgress(100)
    setIsLoading(false)
  }

  const ActiveModeIcon = modeIcons[mode]

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(141,197,174,0.26),transparent_30%),radial-gradient(circle_at_86%_84%,rgba(236,184,132,0.22),transparent_28%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

      <PreferenceControls className="fixed right-4 top-4 z-30 sm:right-6 sm:top-6" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="mb-4 flex min-h-12 items-center justify-between gap-4 pr-28 sm:pr-36">
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-black/10 bg-white/80 px-3 text-sm font-semibold shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/10 dark:bg-black/70 dark:hover:bg-black"
          >
            <ArrowLeft className="h-4 w-4" />
            {copy.home}
          </Link>

          <div className="hidden items-center gap-2 rounded-lg border border-black/10 bg-white/70 px-3 py-2 text-sm text-muted-foreground shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-black/50 md:flex">
            <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-200" />
            {copy.appName}
          </div>
        </header>

        <section className="mb-5 grid gap-4 lg:grid-cols-[minmax(280px,410px)_1fr] lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <p className="mb-2 text-sm font-semibold uppercase text-muted-foreground">
              {copy.appName}
            </p>
            <h1 className="font-serif text-4xl font-black tracking-normal text-balance sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              {copy.subtitle}
            </p>
          </motion.div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border bg-card/86 p-1 shadow-xl shadow-black/5 backdrop-blur-xl dark:bg-card/72">
            {(Object.keys(copy.modes) as GenerationMode[]).map((itemMode) => {
              const Icon = modeIcons[itemMode]

              return (
                <button
                  key={itemMode}
                  type="button"
                  onClick={() => handleModeChange(itemMode)}
                  className={cn(
                    'flex h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-all',
                    mode === itemMode
                      ? 'bg-primary text-primary-foreground shadow-sm shadow-black/10'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{copy.modes[itemMode]}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="grid flex-1 gap-4 lg:grid-cols-[minmax(300px,420px)_minmax(0,1fr)_minmax(260px,320px)]">
          <form
            onSubmit={handleSubmit}
            className="flex min-h-[640px] flex-col rounded-lg border bg-card/90 shadow-2xl shadow-black/10 backdrop-blur-xl dark:bg-card/76 dark:shadow-black/40"
          >
            <div className="border-b p-4">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">{copy.prompt}</h2>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-auto p-4">
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={copy.promptPlaceholder[mode]}
                className="min-h-32 w-full resize-none rounded-lg border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground shadow-sm shadow-black/5 outline-none transition-shadow placeholder:text-muted-foreground/70 focus:border-ring focus:ring-[3px] focus:ring-ring/20"
              />

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Wand2 className="h-3.5 w-3.5" />
                  {copy.suggestions}
                </div>
                <div className="grid gap-2">
                  {suggestions[mode][locale].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setPrompt(suggestion)}
                      className="rounded-lg border bg-background/70 px-3 py-2 text-left text-xs leading-5 text-muted-foreground shadow-sm shadow-black/5 transition-colors hover:border-ring/60 hover:text-foreground"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FieldShell icon={Palette} label={copy.style}>
                  <StudioSelect value={style} onChange={setStyle} options={styleOptions} />
                </FieldShell>
                <FieldShell icon={ImageIcon} label={copy.background}>
                  <StudioSelect value={background} onChange={setBackground} options={backgroundOptions} />
                </FieldShell>
                <FieldShell icon={Sun} label={copy.lighting}>
                  <StudioSelect value={lighting} onChange={setLighting} options={lightingOptions} />
                </FieldShell>
                <FieldShell icon={User} label={copy.pose}>
                  <StudioSelect value={pose} onChange={setPose} options={poseOptions} />
                </FieldShell>
                <FieldShell icon={Monitor} label={copy.ratio}>
                  <StudioSelect value={ratio} onChange={setRatio} options={ratioOptions} />
                </FieldShell>
                <FieldShell icon={Cpu} label={copy.model}>
                  <StudioSelect value={model} onChange={setModel} options={modelOptions[mode]} />
                </FieldShell>
              </div>

              <FieldShell icon={Settings2} label={copy.resolution}>
                <StudioSelect value={resolution} onChange={setResolution} options={resolutionOptions[mode]} />
              </FieldShell>

              <label className="flex items-center justify-between rounded-lg border bg-background/70 px-3 py-2 text-sm shadow-sm shadow-black/5">
                <span className="font-medium">{copy.advanced}</span>
                <input
                  type="checkbox"
                  checked={advanced}
                  onChange={(event) => setAdvanced(event.target.checked)}
                  className="h-4 w-4 accent-[var(--ring)]"
                />
              </label>

              {advanced ? (
                <div className="space-y-4 rounded-lg border bg-muted/45 p-3">
                  <label className="block space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {copy.negativePrompt}
                    </span>
                    <textarea
                      value={negativePrompt}
                      onChange={(event) => setNegativePrompt(event.target.value)}
                      placeholder={copy.negativePlaceholder}
                      className="min-h-20 w-full resize-none rounded-lg border border-input bg-card px-3 py-2 text-xs leading-5 outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/20"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      {copy.seed}
                      <span className="text-foreground">{seed}</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1000000}
                      step={1}
                      value={seed}
                      onChange={(event) => setSeed(Number(event.target.value))}
                      className="w-full accent-[var(--ring)]"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      {copy.steps}
                      <span className="text-foreground">{steps}</span>
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={150}
                      step={1}
                      value={steps}
                      onChange={(event) => setSteps(Number(event.target.value))}
                      className="w-full accent-[var(--ring)]"
                    />
                  </label>
                </div>
              ) : null}
            </div>

            <div className="border-t p-4">
              <Button type="submit" className="h-11 w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                {copy.generate[mode]}
              </Button>
            </div>
          </form>

          <div className="relative min-h-[640px] overflow-hidden rounded-lg border bg-card/90 shadow-2xl shadow-black/10 backdrop-blur-xl dark:bg-card/76 dark:shadow-black/40">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(141,197,174,0.18),transparent_28%),radial-gradient(circle_at_82%_80%,rgba(236,184,132,0.16),transparent_30%)]" />

            <div className="relative z-10 flex h-full min-h-[640px] flex-col">
              <div className="flex items-center justify-between border-b p-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    {copy.preview}
                  </p>
                  <h2 className="mt-1 text-lg font-bold">{isLoading ? copy.generating[mode][loadingTextIndex] : copy.latest}</h2>
                </div>
                <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2 text-xs font-semibold text-muted-foreground">
                  <ActiveModeIcon className="h-4 w-4" />
                  {copy.modes[mode]}
                </div>
              </div>

              <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
                <div className="relative aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-lg border bg-muted shadow-2xl shadow-black/20">
                  {isLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-card/90 p-8 text-center">
                      <div className="grid h-16 w-16 place-items-center rounded-full border border-ring/30 bg-accent text-accent-foreground">
                        <Loader2 className="h-7 w-7 animate-spin" />
                      </div>
                      <div className="w-full max-w-xs">
                        <p className="mb-3 text-sm font-semibold">{copy.generating[mode][loadingTextIndex]}</p>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-200"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : currentItem ? (
                    <>
                      <img
                        src={currentItem.url}
                        alt={currentItem.prompt}
                        className={cn(
                          'h-full w-full object-cover transition-transform duration-700',
                          isRotating && 'animate-[spin_7s_linear_infinite]',
                          isPlaying && !isRotating && 'scale-105',
                        )}
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/76 via-black/28 to-transparent p-5 text-white">
                        <div className="mb-2 inline-flex items-center rounded-full bg-white/14 px-2.5 py-1 text-xs backdrop-blur">
                          <Clock className="mr-1.5 h-3.5 w-3.5" />
                          {formatDate(currentItem.timestamp, copy)}
                        </div>
                        <p className="line-clamp-2 text-sm font-medium leading-6">
                          {currentItem.prompt}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center text-muted-foreground">
                      <ImageIcon className="mb-4 h-10 w-10" />
                      <p className="text-sm">{copy.previewHint}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {isLoading ? copy.generating[mode][loadingTextIndex] : copy.ready}
                </div>
                <div className="flex items-center gap-2">
                  {mode === 'video' ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => setIsPlaying((value) => !value)}>
                      {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                      {isPlaying ? copy.pause : copy.play}
                    </Button>
                  ) : null}
                  {mode === 'avatar' ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => setIsRotating((value) => !value)}>
                      <RotateCw className="mr-2 h-4 w-4" />
                      {isRotating ? copy.stopRotate : copy.rotate}
                    </Button>
                  ) : null}
                  <Button type="button" variant="outline" size="sm">
                    {copy.openSettings}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <aside className="flex min-h-[640px] flex-col rounded-lg border bg-card/90 shadow-2xl shadow-black/10 backdrop-blur-xl dark:bg-card/76 dark:shadow-black/40">
            <div className="flex items-center justify-between border-b p-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">{copy.history}</h2>
              </div>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {filteredHistory.length}
              </button>
            </div>

            <div className="border-b p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={copy.searchHistory}
                  type="search"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-auto p-3">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item) => {
                  const Icon = modeIcons[item.mode]

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id)
                        handleModeChange(item.mode)
                      }}
                      className={cn(
                        'grid w-full grid-cols-[64px,1fr] gap-3 rounded-lg border p-2 text-left transition-all',
                        selectedId === item.id
                          ? 'border-ring/60 bg-accent/70'
                          : 'bg-background/62 hover:border-ring/40 hover:bg-background',
                      )}
                    >
                      <img
                        src={item.url}
                        alt=""
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <span className="min-w-0">
                        <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Icon className="h-3.5 w-3.5" />
                          {copy.modes[item.mode]} · {formatDate(item.timestamp, copy)}
                        </span>
                        <span className="line-clamp-2 text-sm font-medium leading-5">
                          {item.prompt}
                        </span>
                      </span>
                    </button>
                  )
                })
              ) : (
                <div className="grid min-h-40 place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
                  {copy.emptyHistory}
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </main>
  )
}
