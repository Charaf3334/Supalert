import type { Request } from 'express'

export function getClientIp(req: Request) {
	const cloudflareIp = req.headers['cf-connecting-ip']
	if (typeof(cloudflareIp) === 'string')
		return cloudflareIp
	return req.ip ?? 'unknown'
}