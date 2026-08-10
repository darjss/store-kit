import { app } from '@store-kit/api'
import type { Fetchable } from 'astro'
import { astro, FetchState } from 'astro/fetch'
import { env } from 'cloudflare:workers'

import { validateCoolKicksEnvironment } from './environment'

let environmentIsValid = false

const mediaPath = /^\/products\/.+\.(?:avif|gif|jpe?g|png|svg|webp)$/
const paymentActionPath = /^\/api\/orders\/[^/]+\/payment\/(?:claim|refresh)$/

const blocksPrivateDemoMutation = (request: Request, pathname: string) =>
  request.method !== 'GET' &&
  request.method !== 'HEAD' &&
  (pathname === '/api/checkout' ||
    paymentActionPath.test(pathname) ||
    pathname.startsWith('/api/webhooks/'))

export default {
  async fetch(request) {
    if (!environmentIsValid) {
      validateCoolKicksEnvironment(env, { localDevelopment: import.meta.env.DEV })
      environmentIsValid = true
    }

    const pathname = new URL(request.url).pathname

    if ((request.method === 'GET' || request.method === 'HEAD') && mediaPath.test(pathname)) {
      const key = pathname
        .slice(1)
        .split('/')
        .map(segment => decodeURIComponent(segment))
        .join('/')
      if (request.method === 'HEAD') {
        const object = await env.MEDIA.head(key)
        if (!object) return new Response(null, { status: 404 })

        const headers = new Headers()
        object.writeHttpMetadata(headers)
        headers.set('etag', object.httpEtag)
        return new Response(null, { headers })
      }

      const object = await env.MEDIA.get(key)
      if (!object) return new Response(null, { status: 404 })

      const headers = new Headers()
      object.writeHttpMetadata(headers)
      headers.set('etag', object.httpEtag)
      return new Response(object.body, { headers })
    }

    if (blocksPrivateDemoMutation(request, pathname)) {
      return Response.json(
        { message: 'Private demo: checkout and payment actions are disabled.' },
        { status: 403 },
      )
    }

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      return app.handle(request)
    }

    return astro(new FetchState(request))
  },
} satisfies Fetchable
