import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const defaultImageModels = ['gpt-image-1', 'gpt-image-1.5', 'gpt-image-2']

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function normalizeBaseUrl(value: string | undefined) {
  return (value || 'https://api.mouubox.com').replace(/\/+$/, '')
}

async function readJsonBody(req: IncomingMessage) {
  const chunks: Buffer[] = []

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
}

function errorMessageFromPayload(payload: unknown, fallback: string) {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    const error = record.error

    if (error && typeof error === 'object') {
      const message = (error as Record<string, unknown>).message
      if (typeof message === 'string' && message.trim()) return message
    }

    for (const key of ['message', 'detail', 'error']) {
      const value = record[key]
      if (typeof value === 'string' && value.trim()) return value
    }
  }

  return fallback || 'Image API request failed'
}

function extractImages(payload: unknown) {
  if (!payload || typeof payload !== 'object') return []

  const data = (payload as Record<string, unknown>).data
  if (!Array.isArray(data)) return []

  return data
    .map((item) => {
      if (!item || typeof item !== 'object') return null

      const record = item as Record<string, unknown>
      const url = typeof record.url === 'string' ? record.url : ''
      const b64Json = typeof record.b64_json === 'string' ? record.b64_json : ''
      const revisedPrompt =
        typeof record.revised_prompt === 'string' ? record.revised_prompt : undefined

      if (!url && !b64Json) return null

      return {
        revisedPrompt,
        url: url || `data:image/png;base64,${b64Json}`,
      }
    })
    .filter(Boolean)
}

function mouuboxImageApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'mouubox-image-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0]
        const apiKey = env.MOUUBOX_API_KEY || process.env.MOUUBOX_API_KEY
        const baseUrl = normalizeBaseUrl(env.MOUUBOX_BASE_URL || process.env.MOUUBOX_BASE_URL)

        if (pathname === '/api/image/models') {
          if (req.method !== 'GET') {
            sendJson(res, 405, { detail: 'Method not allowed' })
            return
          }

          if (!apiKey) {
            sendJson(res, 200, { models: defaultImageModels, source: 'fallback' })
            return
          }

          try {
            const upstream = await fetch(`${baseUrl}/v1/models`, {
              headers: { Authorization: `Bearer ${apiKey}` },
            })
            const payload = (await upstream.json().catch(() => null)) as unknown
            const data =
              payload && typeof payload === 'object'
                ? (payload as Record<string, unknown>).data
                : null
            const models = Array.isArray(data)
              ? data
                  .map((item) =>
                    item && typeof item === 'object'
                      ? String((item as Record<string, unknown>).id || '')
                      : '',
                  )
                  .filter((id) => id.toLowerCase().includes('image'))
              : []

            sendJson(res, 200, {
              models: models.length ? models : defaultImageModels,
              source: upstream.ok ? 'mouubox' : 'fallback',
            })
          } catch (error) {
            sendJson(res, 200, {
              detail: error instanceof Error ? error.message : 'Unable to fetch image models',
              models: defaultImageModels,
              source: 'fallback',
            })
          }

          return
        }

        if (pathname === '/api/image/generate') {
          if (req.method !== 'POST') {
            sendJson(res, 405, { detail: 'Method not allowed' })
            return
          }

          if (!apiKey) {
            sendJson(res, 500, { detail: 'Missing MOUUBOX_API_KEY in .env.local' })
            return
          }

          try {
            const body = await readJsonBody(req)
            const prompt = String(body.prompt || '').trim()
            const model = String(body.model || defaultImageModels[0]).trim()
            const size = String(body.size || '1024x1024').replace(/\s+/g, '')
            const n = Math.max(1, Math.min(4, Number(body.n || 1)))

            if (!prompt) {
              sendJson(res, 400, { detail: 'Prompt is required' })
              return
            }

            const upstreamPayload: Record<string, unknown> = { model, n, prompt, size }
            const upstream = await fetch(`${baseUrl}/v1/images/generations`, {
              body: JSON.stringify(upstreamPayload),
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              method: 'POST',
            })
            const rawText = await upstream.text()
            const payload = rawText ? (JSON.parse(rawText) as unknown) : null

            if (!upstream.ok) {
              sendJson(res, upstream.status, {
                detail: errorMessageFromPayload(payload, rawText),
                status: upstream.status,
              })
              return
            }

            const images = extractImages(payload)
            if (!images.length) {
              sendJson(res, 502, { detail: 'Image API returned no usable image' })
              return
            }

            sendJson(res, 200, { images, model, size })
          } catch (error) {
            sendJson(res, 500, {
              detail: error instanceof Error ? error.message : 'Image generation failed',
            })
          }

          return
        }

        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [mouuboxImageApiPlugin(env), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
