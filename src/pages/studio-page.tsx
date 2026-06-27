import {
  ArrowLeft,
  Clock,
  Cpu,
  Download,
  Frame,
  Hand,
  History,
  ImageIcon,
  LayoutGrid,
  Loader2,
  MessageCircle,
  Minus,
  MousePointer2,
  Palette,
  Plus,
  RotateCw,
  Save,
  Search,
  Settings2,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type {
  ComponentType,
  FormEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { PreferenceControls } from '@/components/preference-controls'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePreferences, type Locale } from '@/lib/preferences'
import { cn } from '@/lib/utils'

type CanvasTool = 'select' | 'pan' | 'frame'
type NodeStatus = 'complete' | 'running' | 'failed'
type GenerationMode = 'txt2img' | 'img2img' | 'inpaint' | 'outpaint'
type GenerationAction = 'generate' | 'variation' | 'upscale' | 'inpaint' | 'outpaint'

type IconComponent = ComponentType<{ className?: string }>

type GenerationNode = {
  id: string
  accent: string
  action: GenerationAction
  createdAt: number
  error?: string
  imageUrl?: string
  mode: GenerationMode
  model: string
  parentId?: string
  prompt: string
  revisedPrompt?: string
  seed: number
  size: string
  status: NodeStatus
  title: Record<Locale, string>
  visual: number
  x: number
  y: number
}

type ImageApiResult = {
  detail?: string
  images?: Array<{ revisedPrompt?: string; url: string }>
  model?: string
  size?: string
}

type StudioCopy = {
  action: string
  actions: Record<GenerationAction, string>
  api: string
  appName: string
  batch: string
  canvas: string
  canvasName: string
  created: string
  download: string
  endpoint: string
  export: string
  failed: string
  generation: string
  generate: string
  generating: string
  grid: string
  history: string
  home: string
  images: string
  model: string
  negative: string
  negativePlaceholder: string
  outpaint: string
  prompt: string
  promptPlaceholder: string
  queue: string
  ready: string
  remix: string
  repaint: string
  resetView: string
  saved: string
  searchResults: string
  seed: string
  selected: string
  share: string
  steps: string
  strength: string
  template: string
  upscale: string
  zoom: string
  modes: Record<GenerationMode, string>
  toolsMap: Record<CanvasTool, string>
}

const studioCopy: Record<Locale, StudioCopy> = {
  zh: {
    action: '操作',
    actions: {
      generate: '新生成',
      variation: '变体',
      upscale: '放大',
      inpaint: '局部重绘',
      outpaint: '外扩',
    },
    api: 'MouuBox API',
    appName: '一念成像 Canvas',
    batch: '批量',
    canvas: '生成画布',
    canvasName: 'API 生成结果 / 无限画布',
    created: '创建',
    download: '下载图片',
    endpoint: '画幅',
    export: '导出',
    failed: '生成失败',
    generation: '生成参数',
    generate: '调用 API 生成',
    generating: '生成中',
    grid: '网格',
    history: '结果流',
    home: '首页',
    images: '张图',
    model: '模型',
    negative: '反向提示词',
    negativePlaceholder: '低清、畸形、杂乱、错误文字、过曝、白边、硬边',
    outpaint: '外扩',
    prompt: '提示词',
    promptPlaceholder: '高端护肤品广告图，半透明玻璃瓶，薄荷绿色背景，柔和自然光，精致水汽，商业摄影',
    queue: '队列',
    ready: '准备生成',
    remix: '变体',
    repaint: '局部重绘',
    resetView: '复位视图',
    saved: '本地安全代理',
    searchResults: '搜索结果',
    seed: '种子',
    selected: '选中结果',
    share: '分享',
    steps: '步数',
    strength: '重绘强度',
    template: '模板',
    upscale: '放大',
    zoom: '缩放',
    modes: {
      txt2img: '文生图',
      img2img: '图生图',
      inpaint: '局部重绘',
      outpaint: '外扩画面',
    },
    toolsMap: {
      select: '选择',
      pan: '漫游',
      frame: '选区',
    },
  },
  en: {
    action: 'Action',
    actions: {
      generate: 'Generate',
      variation: 'Variation',
      upscale: 'Upscale',
      inpaint: 'Inpaint',
      outpaint: 'Outpaint',
    },
    api: 'MouuBox API',
    appName: 'Mind Image Canvas',
    batch: 'Batch',
    canvas: 'Generation canvas',
    canvasName: 'API results / Infinite canvas',
    created: 'Created',
    download: 'Download image',
    endpoint: 'Size',
    export: 'Export',
    failed: 'Generation failed',
    generation: 'Generation settings',
    generate: 'Generate via API',
    generating: 'Generating',
    grid: 'Grid',
    history: 'Result stream',
    home: 'Home',
    images: 'images',
    model: 'Model',
    negative: 'Negative prompt',
    negativePlaceholder: 'low quality, warped, cluttered, bad text, overexposed, hard edges',
    outpaint: 'Outpaint',
    prompt: 'Prompt',
    promptPlaceholder: 'Premium skincare campaign image, translucent glass bottle, mint green background, soft daylight, delicate mist, commercial photography',
    queue: 'Queue',
    ready: 'Ready',
    remix: 'Variations',
    repaint: 'Inpaint',
    resetView: 'Reset view',
    saved: 'Local secure proxy',
    searchResults: 'Search results',
    seed: 'Seed',
    selected: 'Selected result',
    share: 'Share',
    steps: 'Steps',
    strength: 'Denoise strength',
    template: 'Template',
    upscale: 'Upscale',
    zoom: 'Zoom',
    modes: {
      txt2img: 'Text to image',
      img2img: 'Image to image',
      inpaint: 'Inpaint',
      outpaint: 'Outpaint',
    },
    toolsMap: {
      select: 'Select',
      pan: 'Pan',
      frame: 'Region',
    },
  },
}

const canvasTools: Array<{ icon: IconComponent; id: CanvasTool; shortcut: string }> = [
  { id: 'select', icon: MousePointer2, shortcut: 'V' },
  { id: 'pan', icon: Hand, shortcut: 'H' },
  { id: 'frame', icon: Frame, shortcut: 'F' },
]

const defaultModels = ['gpt-image-1', 'gpt-image-1.5', 'gpt-image-2']
const sizes = ['1024 x 1024', '1536 x 1024', '1024 x 1536', 'auto']
const nodeWidth = 286
const nodeMidY = 150

const accents = ['#4c7c68', '#d27648', '#6c78d8', '#c79b2d', '#2f7f9f']

const visualRecipes = [
  {
    bg: 'linear-gradient(135deg,#dff4ea 0%,#f8fbf4 48%,#b7dfd2 100%)',
    bottle: 'linear-gradient(160deg,rgba(255,255,255,.72),rgba(172,214,200,.34))',
    color: '#4c7c68',
    glow: 'rgba(76,124,104,.28)',
    label: '#f6fbf7',
  },
  {
    bg: 'linear-gradient(135deg,#f8e5d6 0%,#fff8ef 42%,#d8b08a 100%)',
    bottle: 'linear-gradient(160deg,rgba(255,255,255,.72),rgba(221,166,119,.34))',
    color: '#d27648',
    glow: 'rgba(210,118,72,.28)',
    label: '#fff6ec',
  },
  {
    bg: 'linear-gradient(135deg,#e8e8ff 0%,#fbfbff 48%,#b6c1f1 100%)',
    bottle: 'linear-gradient(160deg,rgba(255,255,255,.72),rgba(156,168,232,.36))',
    color: '#6c78d8',
    glow: 'rgba(108,120,216,.3)',
    label: '#f7f8ff',
  },
  {
    bg: 'linear-gradient(135deg,#fbefd0 0%,#fffaf1 46%,#d9c27a 100%)',
    bottle: 'linear-gradient(160deg,rgba(255,255,255,.76),rgba(220,190,99,.34))',
    color: '#c79b2d',
    glow: 'rgba(232,189,84,.32)',
    label: '#fff9df',
  },
]

const initialNodes: GenerationNode[] = [
  {
    id: 'hero-bottle',
    accent: accents[0],
    action: 'generate',
    createdAt: Date.now() - 1000 * 60 * 24,
    imageUrl: '',
    mode: 'txt2img',
    model: defaultModels[0],
    prompt: 'Premium skincare campaign image, translucent glass bottle, mint green background, soft daylight, delicate mist',
    seed: 420991,
    size: sizes[0],
    status: 'complete',
    title: { zh: '主视觉 01', en: 'Hero visual 01' },
    visual: 0,
    x: 120,
    y: 112,
  },
  {
    id: 'variation',
    accent: accents[1],
    action: 'variation',
    createdAt: Date.now() - 1000 * 60 * 18,
    mode: 'img2img',
    model: defaultModels[0],
    parentId: 'hero-bottle',
    prompt: 'Same product, warmer light, reflective tabletop, editorial crop',
    seed: 421044,
    size: sizes[1],
    status: 'complete',
    title: { zh: '暖光变体', en: 'Warm variation' },
    visual: 1,
    x: 524,
    y: 86,
  },
  {
    id: 'outpaint',
    accent: accents[2],
    action: 'outpaint',
    createdAt: Date.now() - 1000 * 60 * 12,
    mode: 'outpaint',
    model: defaultModels[1],
    parentId: 'hero-bottle',
    prompt: 'Extend the scene into a wide summer campaign backdrop with soft botanicals',
    seed: 421102,
    size: sizes[1],
    status: 'complete',
    title: { zh: '横幅外扩', en: 'Banner outpaint' },
    visual: 2,
    x: 304,
    y: 438,
  },
]

const promptIdeas: Record<Locale, string[]> = {
  zh: [
    '产品三视图，正面、侧面、顶面，同一瓶精华液，浅暖灰背景，专业产品摄影',
    '4宫格剧情推演，同一人物在雨夜街角从等待到转身离开，电影感光影',
    '6宫格光影对比，同一香水瓶在金色时刻、阴天柔光、霓虹夜景等不同光线下',
  ],
  en: [
    'Product reference sheet, front side and top views of the same serum bottle, warm gray background',
    'Four-panel storyboard, one person on a rainy street corner moving from waiting to leaving',
    'Six-panel lighting comparison of one perfume bottle under golden hour, overcast, neon night and more',
  ],
}

function Surface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        'rounded-lg border bg-card/88 shadow-2xl shadow-black/10 backdrop-blur-xl dark:bg-card/76 dark:shadow-black/40',
        className,
      )}
    >
      {children}
    </section>
  )
}

function SectionTitle({
  children,
  icon: Icon,
}: {
  children: ReactNode
  icon: IconComponent
}) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      {children}
    </div>
  )
}

function normalizeSize(size: string) {
  return size.toLowerCase() === 'auto' ? 'auto' : size.replace(/\s+/g, '')
}

function formatTime(value: number, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(value)
}

function buildPrompt(basePrompt: string, negativePrompt: string, seed: number, steps: number, strength: number) {
  const cleanPrompt = basePrompt.trim()
  const cleanNegative = negativePrompt.trim()
  const lines = [
    cleanPrompt,
    `Seed reference ${seed}. Rendering steps ${steps}. Edit strength ${strength}%.`,
  ]

  if (cleanNegative) {
    lines.push(`Avoid: ${cleanNegative}.`)
  }

  return lines.join('\n')
}

function branchPrompt(action: GenerationAction, source: GenerationNode) {
  if (action === 'variation') {
    return `${source.prompt}, create a fresh variation with the same subject identity, new composition, refined lighting`
  }

  if (action === 'upscale') {
    return `${source.prompt}, upscale quality, sharper material detail, clean commercial finish, high resolution`
  }

  if (action === 'inpaint') {
    return `${source.prompt}, edit the selected region, improve the label and reflections while preserving the original subject`
  }

  if (action === 'outpaint') {
    return `${source.prompt}, extend the scene beyond the current frame, coherent background, natural edge continuation`
  }

  return source.prompt
}

function GeneratedImage({
  className,
  imageUrl,
  label,
  status,
  visual,
}: {
  className?: string
  imageUrl?: string
  label: string
  status?: NodeStatus
  visual: number
}) {
  const recipe = visualRecipes[visual % visualRecipes.length]

  if (imageUrl) {
    return (
      <img
        alt={label}
        className={cn(
          'h-full w-full object-cover',
          status === 'running' && 'opacity-50 blur-[1px]',
          className,
        )}
        src={imageUrl}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative h-full w-full overflow-hidden', className)}
      style={{ background: recipe.bg }}
    >
      <div
        className="absolute -left-16 top-8 h-48 w-48 rounded-full blur-3xl"
        style={{ backgroundColor: recipe.glow }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/12 to-transparent" />
      <div className="absolute left-[12%] top-[14%] h-[22%] w-[54%] rounded-full bg-white/34 blur-2xl" />
      <div
        className="absolute left-[18%] top-[16%] h-[66%] w-[24%] rounded-[2rem] border border-white/70 shadow-2xl shadow-black/20 backdrop-blur-sm"
        style={{ background: recipe.bottle }}
      >
        <div className="absolute left-1/2 top-[-12%] h-[16%] w-[42%] -translate-x-1/2 rounded-t-xl border border-white/70 bg-white/60" />
        <div
          className="absolute left-[17%] right-[17%] top-[34%] h-[28%] rounded-lg border border-white/70"
          style={{ backgroundColor: recipe.label }}
        />
        <div className="absolute bottom-[12%] left-[22%] right-[22%] h-1 rounded-full bg-white/60" />
      </div>
      <div
        className="absolute bottom-[17%] right-[14%] h-[34%] w-[34%] rounded-[34%_66%_42%_58%] border border-white/52 shadow-xl shadow-black/10"
        style={{ backgroundColor: recipe.color, opacity: 0.2 }}
      />
      <div className="absolute bottom-[14%] left-[8%] right-[8%] h-px bg-white/60" />
      <div className="absolute right-[12%] top-[16%] grid gap-2">
        <span className="h-2 w-16 rounded-full bg-white/54" />
        <span className="h-2 w-10 rounded-full bg-white/40" />
        <span className="h-2 w-14 rounded-full bg-white/34" />
      </div>
    </div>
  )
}

function StudioSelect({
  onChange,
  options,
  value,
}: {
  onChange: (value: string) => void
  options: string[]
  value: string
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

function RangeControl({
  label,
  max,
  min,
  onChange,
  suffix = '',
  value,
}: {
  label: string
  max: number
  min: number
  onChange: (value: number) => void
  suffix?: string
  value: number
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
        {label}
        <span className="tabular-nums text-foreground">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-[var(--ring)]"
      />
    </label>
  )
}

export function StudioPage() {
  const { locale } = usePreferences()
  const copy = studioCopy[locale]
  const [activeTool, setActiveTool] = useState<CanvasTool>('select')
  const [mode, setMode] = useState<GenerationMode>('txt2img')
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState(copy.negativePlaceholder)
  const [modelOptions, setModelOptions] = useState(defaultModels)
  const [model, setModel] = useState(defaultModels[0])
  const [size, setSize] = useState(sizes[0])
  const [batch, setBatch] = useState(1)
  const [steps, setSteps] = useState(32)
  const [strength, setStrength] = useState(48)
  const [zoom, setZoom] = useState(72)
  const [seed, setSeed] = useState(420991)
  const [showGrid, setShowGrid] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState(initialNodes[0].id)
  const [nodes, setNodes] = useState(initialNodes)
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 })
  const [panState, setPanState] = useState<{
    pointerId: number
    startX: number
    startY: number
    x: number
    y: number
  } | null>(null)

  useEffect(() => {
    let ignore = false

    fetch('/api/image/models')
      .then((response) => response.json() as Promise<{ models?: string[] }>)
      .then((data) => {
        if (ignore) return
        const nextModels = Array.isArray(data.models) && data.models.length ? data.models : defaultModels
        setModelOptions(nextModels)
        setModel((current) => (nextModels.includes(current) ? current : nextModels[0]))
      })
      .catch(() => {
        if (!ignore) setModelOptions(defaultModels)
      })

    return () => {
      ignore = true
    }
  }, [])

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? nodes[0]
  const completeNodes = nodes.filter((node) => node.status === 'complete')
  const runningNodes = nodes.filter((node) => node.status === 'running')

  const links = useMemo(
    () =>
      nodes.flatMap((node) => {
        if (!node.parentId) return []
        const parent = nodes.find((item) => item.id === node.parentId)
        return parent ? [{ from: parent, to: node }] : []
      }),
    [nodes],
  )

  const filteredNodes = useMemo(
    () =>
      nodes.filter((node) =>
        `${node.title[locale]} ${node.prompt} ${copy.modes[node.mode]} ${copy.actions[node.action]}`
          .toLocaleLowerCase()
          .includes(searchQuery.toLocaleLowerCase()),
      ),
    [copy.actions, copy.modes, locale, nodes, searchQuery],
  )

  const updateZoom = (nextZoom: number) => {
    setZoom(Math.min(132, Math.max(42, nextZoom)))
  }

  const createPendingNodes = ({
    action,
    count,
    parent,
    requestPrompt,
    requestMode,
  }: {
    action: GenerationAction
    count: number
    parent?: GenerationNode
    requestMode: GenerationMode
    requestPrompt: string
  }) => {
    const baseX = parent ? parent.x + 406 : 720 + (nodes.length % 3) * 46
    const baseY = parent ? parent.y + (action === 'outpaint' ? 244 : 46) : 110 + (nodes.length % 4) * 88

    return Array.from({ length: count }, (_, index) => {
      const visual = (nodes.length + index) % visualRecipes.length
      const id = `${Date.now()}-${index}`

      return {
        id,
        accent: accents[(nodes.length + index) % accents.length],
        action,
        createdAt: Date.now(),
        mode: requestMode,
        model,
        parentId: parent?.id,
        prompt: requestPrompt,
        seed: seed + index * 37,
        size,
        status: 'running' as const,
        title: {
          zh: `${copy.actions[action]} ${nodes.length + index + 1}`,
          en: `${copy.actions[action]} ${nodes.length + index + 1}`,
        },
        visual,
        x: baseX + index * 38,
        y: baseY + index * 74,
      }
    })
  }

  const runGeneration = async ({
    action = 'generate',
    parent,
    requestMode = mode,
    requestPrompt,
  }: {
    action?: GenerationAction
    parent?: GenerationNode
    requestMode?: GenerationMode
    requestPrompt: string
  }) => {
    const cleanPrompt = requestPrompt.trim() || copy.promptPlaceholder
    const pendingNodes = createPendingNodes({
      action,
      count: batch,
      parent,
      requestMode,
      requestPrompt: cleanPrompt,
    })
    const pendingIds = pendingNodes.map((node) => node.id)

    setIsGenerating(true)
    setNodes((currentNodes) => [...pendingNodes, ...currentNodes])
    setSelectedNodeId(pendingIds[0])

    try {
      const response = await fetch('/api/image/generate', {
        body: JSON.stringify({
          model,
          n: batch,
          prompt: buildPrompt(cleanPrompt, negativePrompt, seed, steps, strength),
          size: normalizeSize(size),
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      const data = (await response.json().catch(() => ({}))) as ImageApiResult

      if (!response.ok) {
        throw new Error(data.detail || copy.failed)
      }

      const images = data.images || []
      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          const index = pendingIds.indexOf(node.id)

          if (index < 0) return node

          const image = images[index] || images[0]
          if (!image?.url) {
            return { ...node, error: copy.failed, status: 'failed' }
          }

          return {
            ...node,
            imageUrl: image.url,
            model: data.model || model,
            revisedPrompt: image.revisedPrompt,
            size: data.size || size,
            status: 'complete',
          }
        }),
      )
      setSeed((value) => value + 37 * batch)
    } catch (error) {
      const message = error instanceof Error ? error.message : copy.failed
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          pendingIds.includes(node.id) ? { ...node, error: message, status: 'failed' } : node,
        ),
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGenerate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void runGeneration({ action: 'generate', requestMode: mode, requestPrompt: prompt })
  }

  const handleBranch = (action: GenerationAction) => {
    if (!selectedNode) return
    const nextMode: GenerationMode =
      action === 'outpaint' ? 'outpaint' : action === 'inpaint' ? 'inpaint' : 'img2img'
    void runGeneration({
      action,
      parent: selectedNode,
      requestMode: nextMode,
      requestPrompt: branchPrompt(action, selectedNode),
    })
  }

  const handleDownload = (node: GenerationNode) => {
    if (!node.imageUrl) return
    const link = document.createElement('a')
    link.href = node.imageUrl
    link.download = `${node.id}.png`
    link.click()
  }

  const handleCanvasPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement

    if (
      event.button !== 0 ||
      target.closest('[data-node-card], button, input, textarea, select, a')
    ) {
      return
    }

    if (activeTool !== 'pan' && target.closest('[data-canvas-toolbar]')) return

    event.currentTarget.setPointerCapture(event.pointerId)
    setPanState({
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: canvasOffset.x,
      y: canvasOffset.y,
    })
  }

  const handleCanvasPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!panState || panState.pointerId !== event.pointerId) return
    setCanvasOffset({
      x: panState.x + event.clientX - panState.startX,
      y: panState.y + event.clientY - panState.startY,
    })
  }

  const stopCanvasPan = () => {
    setPanState(null)
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(217,238,230,0.68),transparent_34%),linear-gradient(315deg,rgba(236,184,132,0.22),transparent_42%)] dark:bg-[linear-gradient(135deg,rgba(38,58,52,0.58),transparent_34%),linear-gradient(315deg,rgba(99,75,53,0.22),transparent_42%)]" />
      <div className="absolute inset-0 opacity-[0.36] [background-image:linear-gradient(to_right,rgba(76,124,104,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(76,124,104,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

      <PreferenceControls className="fixed right-4 top-4 z-30 hidden sm:right-6 sm:top-6 sm:flex" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-[1540px] flex-col gap-3 px-4 pb-3 pt-4 sm:px-6 sm:pr-40 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <Link
              to="/"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-black/10 bg-white/80 px-3 text-sm font-semibold shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/10 dark:bg-black/70 dark:hover:bg-black"
            >
              <ArrowLeft className="h-4 w-4" />
              {copy.home}
            </Link>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="min-w-0 truncate font-serif text-2xl font-black leading-tight sm:text-3xl">
                  {copy.appName}
                </h1>
                <span className="hidden rounded-lg border bg-card/70 px-2 py-1 text-xs font-semibold text-muted-foreground shadow-sm shadow-black/5 md:inline-flex">
                  {copy.canvas}
                </span>
              </div>
              <p className="mt-1 hidden text-sm text-muted-foreground sm:line-clamp-1">
                {copy.canvasName} · {completeNodes.length} {copy.images} · {runningNodes.length}{' '}
                {copy.queue}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex h-9 items-center gap-2 rounded-lg border bg-card/76 px-3 text-xs font-semibold text-muted-foreground shadow-sm backdrop-blur-md">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  runningNodes.length ? 'animate-pulse bg-amber-500' : 'bg-emerald-500',
                )}
              />
              {copy.api}
            </div>
            <div className="inline-flex h-9 items-center gap-2 rounded-lg border bg-card/76 px-3 text-xs font-semibold text-muted-foreground shadow-sm backdrop-blur-md">
              <Save className="h-4 w-4" />
              {copy.saved}
            </div>
            <Button type="button" variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" />
              {copy.share}
            </Button>
            <Button type="button" size="sm" onClick={() => handleDownload(selectedNode)}>
              <Download className="mr-2 h-4 w-4" />
              {copy.export}
            </Button>
            <PreferenceControls className="flex sm:hidden" />
          </div>
        </header>

        <section className="mx-auto grid w-full max-w-[1540px] flex-1 gap-3 px-4 pb-4 sm:px-6 lg:grid-cols-[324px_minmax(0,1fr)_330px]">
          <Surface className="flex min-h-[620px] flex-col overflow-hidden lg:min-h-[660px]">
            <form onSubmit={handleGenerate} className="flex min-h-0 flex-1 flex-col">
              <div className="border-b p-4">
                <SectionTitle icon={MessageCircle}>{copy.prompt}</SectionTitle>
                <textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder={copy.promptPlaceholder}
                  className="mt-3 min-h-32 w-full resize-none rounded-lg border border-input bg-background px-3 py-3 text-sm leading-6 text-foreground shadow-sm shadow-black/5 outline-none transition-shadow placeholder:text-muted-foreground/70 focus:border-ring focus:ring-[3px] focus:ring-ring/20"
                />
                <div className="mt-3 grid gap-2">
                  {promptIdeas[locale].map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setPrompt(idea)}
                      className="rounded-lg border bg-background/68 px-3 py-2 text-left text-xs leading-5 text-muted-foreground shadow-sm shadow-black/5 transition-colors hover:border-ring/50 hover:text-foreground"
                    >
                      <span className="mr-2 font-semibold text-foreground">{copy.template}</span>
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-auto p-4">
                <SectionTitle icon={Settings2}>{copy.generation}</SectionTitle>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(copy.modes) as GenerationMode[]).map((itemMode) => (
                    <button
                      key={itemMode}
                      type="button"
                      onClick={() => setMode(itemMode)}
                      className={cn(
                        'h-10 rounded-lg border px-2 text-xs font-semibold transition-all',
                        mode === itemMode
                          ? 'border-ring/70 bg-primary text-primary-foreground shadow-sm shadow-black/10'
                          : 'bg-background/70 text-muted-foreground hover:border-ring/50 hover:text-foreground',
                      )}
                    >
                      {copy.modes[itemMode]}
                    </button>
                  ))}
                </div>

                <label className="block space-y-2">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <Cpu className="h-3.5 w-3.5" />
                    {copy.model}
                  </span>
                  <StudioSelect value={model} onChange={setModel} options={modelOptions} />
                </label>

                <label className="block space-y-2">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <ImageIcon className="h-3.5 w-3.5" />
                    {copy.endpoint}
                  </span>
                  <StudioSelect value={size} onChange={setSize} options={sizes} />
                </label>

                <label className="block space-y-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    {copy.negative}
                  </span>
                  <textarea
                    value={negativePrompt}
                    onChange={(event) => setNegativePrompt(event.target.value)}
                    placeholder={copy.negativePlaceholder}
                    className="min-h-20 w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-xs leading-5 outline-none transition-shadow focus:border-ring focus:ring-[3px] focus:ring-ring/20"
                  />
                </label>

                <div className="grid gap-4 rounded-lg border bg-muted/42 p-3">
                  <RangeControl
                    label={copy.batch}
                    min={1}
                    max={2}
                    value={batch}
                    onChange={setBatch}
                  />
                  <RangeControl
                    label={copy.steps}
                    min={12}
                    max={80}
                    value={steps}
                    onChange={setSteps}
                  />
                  <RangeControl
                    label={copy.strength}
                    min={0}
                    max={100}
                    value={strength}
                    onChange={setStrength}
                    suffix="%"
                  />
                  <RangeControl
                    label={copy.seed}
                    min={100000}
                    max={999999}
                    value={seed}
                    onChange={setSeed}
                  />
                </div>
              </div>

              <div className="border-t p-4">
                <Button type="submit" className="h-11 w-full" disabled={isGenerating}>
                  {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  {isGenerating ? copy.generating : copy.generate}
                </Button>
              </div>
            </form>
          </Surface>

          <Surface
            className={cn(
              'relative min-h-[600px] overflow-hidden lg:min-h-[660px]',
              panState ? 'cursor-grabbing' : activeTool === 'pan' ? 'cursor-grab' : 'cursor-default',
            )}
          >
            <div
              className="absolute inset-0 bg-[#f7f5ef] dark:bg-[#0b0e0f]"
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={stopCanvasPan}
              onPointerCancel={stopCanvasPan}
            />
            {showGrid ? (
              <div
                className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(20,20,20,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(20,20,20,0.07)_1px,transparent_1px)] [background-size:32px_32px] dark:[background-image:linear-gradient(to_right,rgba(246,244,239,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(246,244,239,0.08)_1px,transparent_1px)]"
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={stopCanvasPan}
                onPointerCancel={stopCanvasPan}
              />
            ) : null}

            <div
              className="absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2"
              data-canvas-toolbar
            >
              <div className="inline-flex items-center gap-1 rounded-lg border bg-card/82 p-1 shadow-lg shadow-black/5 backdrop-blur-md">
                {canvasTools.map((tool) => {
                  const Icon = tool.icon
                  const isActive = activeTool === tool.id

                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setActiveTool(tool.id)}
                      className={cn(
                        'grid h-8 w-8 place-items-center rounded-lg transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      )}
                      title={`${copy.toolsMap[tool.id]} (${tool.shortcut})`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  )
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-lg border bg-card/82 p-1 shadow-lg shadow-black/5 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setShowGrid((value) => !value)}
                  className={cn(
                    'grid h-8 w-8 place-items-center rounded-lg transition-colors',
                    showGrid
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  )}
                  title={copy.grid}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateZoom(zoom - 8)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-12 px-2 text-center text-xs font-bold tabular-nums">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => updateZoom(zoom + 8)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCanvasOffset({ x: 0, y: 0 })
                    setZoom(72)
                  }}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  title={copy.resetView}
                >
                  <RotateCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="absolute left-[58%] top-[47%] h-[820px] w-[1280px] lg:left-[60%]"
              style={{
                transform: `translate(calc(-50% + ${canvasOffset.x}px), calc(-50% + ${canvasOffset.y}px))`,
              }}
            >
              <motion.div
                className="relative h-full w-full origin-center"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: zoom / 100 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              >
                <svg className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                  {links.map(({ from, to }) => {
                    const startX = from.x + nodeWidth
                    const startY = from.y + nodeMidY
                    const endX = to.x
                    const endY = to.y + nodeMidY
                    const bend = Math.max(90, Math.abs(endX - startX) * 0.42)

                    return (
                      <path
                        key={`${from.id}-${to.id}`}
                        d={`M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`}
                        stroke={to.accent}
                        strokeDasharray="8 8"
                        strokeLinecap="round"
                        strokeWidth="3"
                        opacity="0.5"
                      />
                    )
                  })}
                </svg>

                {nodes.map((node) => {
                  const isSelected = selectedNodeId === node.id

                  return (
                    <button
                      key={node.id}
                      type="button"
                      data-node-card
                      onClick={() => setSelectedNodeId(node.id)}
                      className={cn(
                        'group absolute w-[286px] overflow-hidden rounded-lg border bg-card text-left shadow-2xl shadow-black/14 transition-all',
                        isSelected
                          ? 'border-ring ring-4 ring-ring/18'
                          : 'border-black/10 hover:-translate-y-1 hover:border-ring/50 dark:border-white/10',
                        node.status === 'running' && 'border-dashed',
                        node.status === 'failed' && 'border-destructive/70',
                      )}
                      style={{ left: node.x, top: node.y }}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        <GeneratedImage
                          imageUrl={node.imageUrl}
                          label={node.title[locale]}
                          status={node.status}
                          visual={node.visual}
                          className={cn(
                            'transition-transform duration-500',
                            node.status === 'complete' && 'group-hover:scale-105',
                          )}
                        />
                        {node.status === 'running' ? (
                          <div className="absolute inset-0 grid place-items-center bg-card/52 backdrop-blur-[1px]">
                            <div className="grid h-12 w-12 place-items-center rounded-full border bg-background/90">
                              <Loader2 className="h-5 w-5 animate-spin" />
                            </div>
                          </div>
                        ) : null}
                        {node.status === 'failed' ? (
                          <div className="absolute inset-0 grid place-items-center bg-card/72 p-4 text-center text-xs font-semibold text-destructive backdrop-blur-sm">
                            {node.error || copy.failed}
                          </div>
                        ) : null}
                        <span
                          className="absolute left-3 top-3 rounded-lg px-2 py-1 text-xs font-bold text-white shadow-lg"
                          style={{ backgroundColor: node.accent }}
                        >
                          {copy.actions[node.action]}
                        </span>
                      </div>
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-sm font-bold">{node.title[locale]}</h2>
                          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                            {node.size.split(' ')[0]}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {node.prompt}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </motion.div>
            </div>

            <div className="absolute bottom-4 left-4 z-20 rounded-lg border bg-card/84 px-3 py-2 text-xs font-semibold text-muted-foreground shadow-lg shadow-black/5 backdrop-blur-md">
              {runningNodes.length ? copy.generating : copy.ready} · {copy.toolsMap[activeTool]} ·{' '}
              {copy.zoom} {zoom}%
            </div>

            <div className="absolute bottom-4 right-4 z-20 h-28 w-40 rounded-lg border bg-card/86 p-2 shadow-xl shadow-black/10 backdrop-blur-md">
              <div className="relative h-full rounded-lg border bg-[#f7f5ef] dark:bg-[#0b0e0f]">
                {nodes.slice(0, 8).map((node) => (
                  <span
                    key={node.id}
                    className="absolute h-4 w-6 rounded-sm border border-black/10"
                    style={{
                      backgroundColor: node.status === 'failed' ? '#c64646' : node.accent,
                      left: `${10 + node.x / 12}px`,
                      top: `${8 + node.y / 14}px`,
                    }}
                  />
                ))}
              </div>
            </div>
          </Surface>

          <Surface className="flex min-h-[620px] flex-col overflow-hidden lg:min-h-[660px]">
            <div className="border-b p-4">
              <SectionTitle icon={SlidersHorizontal}>{copy.selected}</SectionTitle>
              <div className="mt-4 overflow-hidden rounded-lg border bg-background/62">
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <GeneratedImage
                    imageUrl={selectedNode.imageUrl}
                    label={selectedNode.title[locale]}
                    status={selectedNode.status}
                    visual={selectedNode.visual}
                  />
                  {selectedNode.status === 'running' ? (
                    <div className="absolute inset-0 grid place-items-center bg-card/54">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : null}
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold">{selectedNode.title[locale]}</p>
                  <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted-foreground">
                    {selectedNode.revisedPrompt || selectedNode.prompt}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-auto p-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isGenerating}
                  onClick={() => handleBranch('variation')}
                >
                  <RotateCw className="mr-2 h-4 w-4" />
                  {copy.remix}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isGenerating}
                  onClick={() => handleBranch('upscale')}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {copy.upscale}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isGenerating}
                  onClick={() => handleBranch('inpaint')}
                >
                  <Palette className="mr-2 h-4 w-4" />
                  {copy.repaint}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isGenerating}
                  onClick={() => handleBranch('outpaint')}
                >
                  <Frame className="mr-2 h-4 w-4" />
                  {copy.outpaint}
                </Button>
              </div>

              <div className="grid gap-3 rounded-lg border bg-muted/40 p-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{copy.model}</span>
                  <span className="truncate font-semibold">{selectedNode.model}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{copy.seed}</span>
                  <span className="font-semibold tabular-nums">{selectedNode.seed}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{copy.endpoint}</span>
                  <span className="font-semibold">{selectedNode.size}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{copy.action}</span>
                  <span className="font-semibold">{copy.actions[selectedNode.action]}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{copy.created}</span>
                  <span className="font-semibold">{formatTime(selectedNode.createdAt, locale)}</span>
                </div>
              </div>

              <Button
                type="button"
                variant="secondary"
                className="w-full"
                disabled={!selectedNode.imageUrl}
                onClick={() => handleDownload(selectedNode)}
              >
                <Download className="mr-2 h-4 w-4" />
                {copy.download}
              </Button>

              <div className="space-y-3">
                <SectionTitle icon={History}>{copy.history}</SectionTitle>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={copy.searchResults}
                    type="search"
                    className="pl-9"
                  />
                </div>
                <div className="space-y-2">
                  {filteredNodes.slice(0, 7).map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={cn(
                        'grid w-full grid-cols-[54px,1fr] gap-3 rounded-lg border p-2 text-left transition-colors',
                        selectedNodeId === node.id
                          ? 'border-ring/60 bg-accent/72'
                          : 'bg-background/58 hover:border-ring/40 hover:bg-background/86',
                      )}
                    >
                      <GeneratedImage
                        imageUrl={node.imageUrl}
                        label={node.title[locale]}
                        status={node.status}
                        visual={node.visual}
                        className="h-14 w-14 rounded-lg"
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {node.status === 'running'
                            ? copy.generating
                            : node.status === 'failed'
                              ? copy.failed
                              : copy.actions[node.action]}
                        </span>
                        <span className="mt-1 block truncate text-sm font-semibold">
                          {node.title[locale]}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t p-4">
              <Button type="button" variant="outline" onClick={() => setSelectedNodeId(runningNodes[0]?.id || selectedNode.id)}>
                <Minus className="mr-2 h-4 w-4" />
                {copy.queue}
              </Button>
              <Button type="button" onClick={() => setCanvasOffset({ x: 0, y: 0 })}>
                <Plus className="mr-2 h-4 w-4" />
                {copy.canvas}
              </Button>
            </div>
          </Surface>
        </section>
      </div>
    </main>
  )
}
