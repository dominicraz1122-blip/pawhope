import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import dotenv from 'dotenv'
import path from 'node:path'

const API_ROUTES = new Set(['create-payment', 'receipt', 'webhook'])

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function localApiDevPlugin() {
  return {
    name: 'local-vercel-api-dev',
    configureServer(server) {
      dotenv.config({
        path: [
          path.resolve(server.config.root, '.env.local'),
          path.resolve(server.config.root, '.env'),
        ],
        quiet: true,
      })

      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const routeName = url.pathname.replace(/^\/+|\/+$/g, '')

        if (!API_ROUTES.has(routeName)) {
          return next()
        }

        try {
          const rawBody = await readRequestBody(req)
          let parsedBody = rawBody
          if (rawBody && (req.headers['content-type'] || '').includes('application/json')) {
            try {
              parsedBody = JSON.parse(rawBody)
            } catch {
              parsedBody = rawBody
            }
          }

          req.body = parsedBody
          req.query = Object.fromEntries(url.searchParams.entries())

          res.status = (statusCode) => {
            res.statusCode = statusCode
            return res
          }
          res.json = (payload) => {
            if (!res.headersSent) {
              res.setHeader('Content-Type', 'application/json')
            }
            res.end(JSON.stringify(payload))
            return res
          }

          const modulePath = path.resolve(server.config.root, 'api', `${routeName}.js`)
          const mod = await server.ssrLoadModule(modulePath)
          return await mod.default(req, res)
        } catch (error) {
          console.error('Local API error:', error)
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ message: 'Server error.' }))
          }
          return undefined
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApiDevPlugin()],
})
