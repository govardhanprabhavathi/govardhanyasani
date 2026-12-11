import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function localRatingsDevPlugin() {
  const dataFile = path.resolve(process.cwd(), '.local', 'ratings.json')

  const readStore = () => {
    try {
      if (fs.existsSync(dataFile)) {
        const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
        const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, ...(parsed.counts || {}) }
        for (const k of [1, 2, 3, 4, 5]) counts[k] = Math.max(0, Number(counts[k]) || 0)
        const total = counts[1] + counts[2] + counts[3] + counts[4] + counts[5]
        const sum = counts[1] * 1 + counts[2] * 2 + counts[3] * 3 + counts[4] * 4 + counts[5] * 5
        return { total, sum, average: total > 0 ? Number((sum / total).toFixed(2)) : 0, counts }
      }
    } catch {
      // fall through to clean empty store
    }
    return { total: 0, sum: 0, average: 0, counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }
  }

  const writeStore = (counts) => {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    const total = counts[1] + counts[2] + counts[3] + counts[4] + counts[5]
    const sum = counts[1] * 1 + counts[2] * 2 + counts[3] * 3 + counts[4] * 4 + counts[5] * 5
    const next = { total, sum, average: total > 0 ? Number((sum / total).toFixed(2)) : 0, counts }
    fs.writeFileSync(dataFile, JSON.stringify(next, null, 2))
    return next
  }

  return {
    name: 'local-ratings-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/ratings', (req, res, next) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')

        if (req.method === 'GET') {
          res.end(JSON.stringify({ configured: true, mode: 'local-file', ...readStore() }))
          return
        }

        if (req.method === 'POST') {
          let raw = ''
          req.on('data', (chunk) => {
            raw += chunk
          })
          req.on('end', () => {
            try {
              const body = JSON.parse(raw || '{}')
              const rating = Number(body.rating)
              const prev = Number(body.previousRating)
              if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                res.statusCode = 400
                res.end(JSON.stringify({ error: 'Invalid rating' }))
                return
              }
              const current = readStore()
              const counts = { ...current.counts }
              if (Number.isInteger(prev) && prev >= 1 && prev <= 5 && counts[prev] > 0) {
                if (prev !== rating) {
                  counts[prev] -= 1
                  counts[rating] += 1
                }
              } else {
                counts[rating] += 1
              }
              const updated = writeStore(counts)
              res.end(JSON.stringify({ configured: true, mode: 'local-file', ...updated }))
            } catch {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid payload' }))
            }
          })
          return
        }

        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localRatingsDevPlugin()],
  assetsInclude: ['**/*.mpeg', '**/*.mp3', '**/*.wav', '**/*.ogg'],
  server: {
    port: 3000,
    host: true
  },
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  }
})
