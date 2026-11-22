import { Injectable } from '@nestjs/common'
import { isBlockedUrl } from '../utils/blocked_url'

interface Candidate
{
    url: string
    size: number
}

const FALLBACK_PATHS = [
    '/favicon.ico', '/favicon.png', '/favicon.svg', '/favicon.gif', '/favicon.jpg', '/favicon.jpeg',
    '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/apple-touch-icon-180x180.png', '/apple-touch-icon-152x152.png',
    '/android-chrome-192x192.png', '/android-chrome-512x512.png',
    '/icon.png', '/icon.svg', '/icon.ico',
    '/images/favicon.ico', '/images/favicon.png', '/img/favicon.ico', '/img/favicon.png',
    '/assets/favicon.ico', '/assets/favicon.png', '/assets/images/favicon.ico',
    '/static/favicon.ico', '/static/favicon.png', '/public/favicon.ico',
]

const MANIFEST_PATHS = ['/manifest.json', '/site.webmanifest', '/manifest.webmanifest']

@Injectable()
export class FaviconService {

    private timeout = 4000
    private maxHtml = 512 * 1024
    private maxIcon = 1024 * 1024
    private maxDataUri = 16 * 1024
    private maxCandidates = 15
    private deadlineMs = 15000

    public async resolve(pageUrl: string) {
        const deadline = Date.now() + this.deadlineMs
        try
        {
            const candidates = await this.collectCandidates(pageUrl, deadline)
            for (const candidate of candidates.slice(0, this.maxCandidates))
            {
                if (Date.now() > deadline)
                    break
                if (await this.verify(candidate.url))
                    return candidate.url
            }
        }
        catch
        {

        }
        return null
    }

    private async collectCandidates(pageUrl: string, deadline: number) {
        const declared: Candidate[] = []
        const origins = new Set<string>([new URL(pageUrl).origin])
        let base = pageUrl
        let manifestUrl: string | null = null
        let browserconfigUrl: string | null = null
        const page = await this.safeFetch(pageUrl)
        if (page)
        {
            base = page.url
            origins.add(new URL(page.url).origin)
            const body = await this.readBody(page.res, this.maxHtml, true)
            const html = body ? body.toString('utf8') : ''
            const baseHref = html.match(/<base\b[^>]*\bhref\s*=\s*["']([^"']+)["']/i)?.[1]
            if (baseHref)
                base = this.resolveUrl(baseHref, base) ?? base
            for (const tag of html.match(/<(?:link|meta)\b[^>]*>/gi) ?? [])
            {
                const a = this.attrs(tag)
                if (tag.toLowerCase().startsWith('<link'))
                {
                    const rels = (a.rel ?? '').toLowerCase().split(/\s+/)
                    if (!a.href)
                        continue
                    const href = this.resolveUrl(a.href, base)
                    if (!href)
                        continue
                    if (rels.includes('manifest'))
                        manifestUrl = href
                    else if (rels.some((r) => ['icon', 'apple-touch-icon', 'apple-touch-icon-precomposed', 'mask-icon', 'fluid-icon'].includes(r)))
                        declared.push({ url: href, size: this.parseSizes(a.sizes) })
                }
                else
                {
                    const name = (a.name ?? '').toLowerCase()
                    const content = a.content
                    if (!content)
                        continue
                    if (name === 'msapplication-tileimage')
                    {
                        const href = this.resolveUrl(content, base)
                        if (href)
                            declared.push({ url: href, size: 144 })
                    }
                    else if (name === 'msapplication-config' && content.toLowerCase() !== 'none')
                        browserconfigUrl = this.resolveUrl(content, base)
                }
            }
        }
        if (Date.now() < deadline)
        {
            for (const manifest of manifestUrl ? [manifestUrl] : MANIFEST_PATHS.map((p) => `${new URL(base).origin}${p}`))
            {
                const icons = await this.manifestIcons(manifest)
                declared.push(...icons)
                if (icons.length > 0)
                    break
            }
        }
        if (Date.now() < deadline)
            declared.push(...await this.browserconfigIcons(browserconfigUrl ?? `${new URL(base).origin}/browserconfig.xml`))
        declared.sort((x, y) => y.size - x.size)
        const guessed: Candidate[] = []
        for (const origin of origins)
            for (const path of FALLBACK_PATHS)
                guessed.push({ url: `${origin}${path}`, size: 0 })
        const seen = new Set<string>()
        return [...declared, ...guessed].filter((c) => !seen.has(c.url) && seen.add(c.url))
    }

    private async manifestIcons(manifestUrl: string) {
        const fetched = await this.safeFetch(manifestUrl)
        if (!fetched || !fetched.res.ok)
        {
            fetched?.res.body?.cancel()
            return []
        }
        try
        {
            const body = await this.readBody(fetched.res, this.maxHtml, false)
            if (!body)
                return []
            const json = JSON.parse(body.toString('utf8'))
            if (!Array.isArray(json.icons))
                return []
            const out: Candidate[] = []
            for (const icon of json.icons)
            {
                if (typeof icon?.src !== 'string')
                    continue
                const url = this.resolveUrl(icon.src, fetched.url)
                if (url)
                    out.push({ url, size: this.parseSizes(icon.sizes) })
            }
            return out
        }
        catch
        {
            return []
        }
    }

    private async browserconfigIcons(configUrl: string | null) {
        if (!configUrl)
            return []
        const fetched = await this.safeFetch(configUrl)
        if (!fetched || !fetched.res.ok)
        {
            fetched?.res.body?.cancel()
            return []
        }
        const body = await this.readBody(fetched.res, this.maxHtml, false)
        if (!body)
            return []
        const out: Candidate[] = []
        for (const m of body.toString('utf8').matchAll(/<(square70x70logo|square150x150logo|wide310x150logo|square310x310logo|TileImage)\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi))
        {
            const url = this.resolveUrl(m[2], fetched.url)
            const size = parseInt(m[1].match(/\d+/)?.[0] ?? '144', 10)
            if (url)
                out.push({ url, size })
        }
        return out
    }

    private async verify(url: string) {
        if (url.startsWith('data:image/'))
            return url.length <= this.maxDataUri
        const fetched = await this.safeFetch(url)
        if (!fetched)
            return false
        if (!fetched.res.ok)
        {
            fetched.res.body?.cancel()
            return false
        }
        const body = await this.readBody(fetched.res, this.maxIcon, false)
        return !!body && this.isImage(body)
    }

    private isImage(buf: Buffer) {
        if (buf.length < 4)
            return false
        const startsWith = (...bytes: number[]) => bytes.every((b, i) => buf[i] === b)
        if (startsWith(0x89, 0x50, 0x4e, 0x47) || startsWith(0x47, 0x49, 0x46, 0x38) || startsWith(0xff, 0xd8, 0xff) || startsWith(0x42, 0x4d))
            return true
        if (startsWith(0x00, 0x00, 0x01, 0x00) || startsWith(0x00, 0x00, 0x02, 0x00))
            return true
        if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP')
            return true
        if (buf.length > 12 && buf.subarray(4, 12).toString().startsWith('ftypavif'))
            return true
        const head = buf.subarray(0, 1024).toString('utf8').toLowerCase()
        return head.includes('<svg') && !head.includes('<html')
    }

    private async safeFetch(url: string, maxRedirects = 3) {
        try
        {
            let current = url
            for (let i = 0; i <= maxRedirects; i++)
            {
                if (await isBlockedUrl(current))
                    return null
                const res = await fetch(current, {
                    redirect: 'manual',
                    signal: AbortSignal.timeout(this.timeout),
                    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; UptimeMonitor/1.0)', 'Accept': '*/*' },
                })
                if (res.status >= 300 && res.status < 400)
                {
                    const location = res.headers.get('location')
                    res.body?.cancel()
                    if (!location)
                        return null
                    current = new URL(location, current).toString()
                    continue
                }
                return { res, url: current }
            }
        }
        catch
        {

        }
        return null
    }

    private async readBody(res: Response, max: number, truncate: boolean) {
        try
        {
            const reader = res.body?.getReader()
            if (!reader)
                return null
            const chunks: Uint8Array[] = []
            let size = 0
            while (true)
            {
                const { done, value } = await reader.read()
                if (done)
                    break
                size += value.length
                if (size > max)
                {
                    reader.cancel()
                    if (!truncate)
                        return null
                    chunks.push(value)
                    break
                }
                chunks.push(value)
            }
            return Buffer.concat(chunks)
        }
        catch
        {
            return null
        }
    }

    private attrs(tag: string) {
        const out: Record<string, string> = {}
        for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g))
            out[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? '').trim().replace(/&amp;/g, '&')
        return out
    }

    private resolveUrl(value: string, base: string) {
        if (value.startsWith('data:image/'))
            return value
        try
        {
            const url = new URL(value, base)
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null
        }
        catch
        {
            return null
        }
    }

    private parseSizes(sizes?: string) {
        if (!sizes)
            return 0
        if (sizes.toLowerCase().includes('any'))
            return 512
        const nums = Array.from(sizes.matchAll(/(\d+)x\d+/gi)).map((m) => parseInt(m[1], 10))
        return nums.length ? Math.max(...nums) : 0
    }
}