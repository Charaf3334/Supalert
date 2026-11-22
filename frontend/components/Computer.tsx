"use client"

import { useEffect, useRef } from "react"

const COLOR = "52, 211, 153"
const STEP = 0.04
const TILT = 0.26
const SCREEN_W = 0.9
const SCREEN_H = 0.5
const MONITOR_Y = 0.35

const light = (() => {
	const v = [-0.4, 0.7, 0.6]
	const l = Math.hypot(v[0], v[1], v[2])
	return [v[0] / l, v[1] / l, v[2] / l]
})()

interface Point
{
	x: number
	y: number
	z: number
	nx: number
	ny: number
	nz: number
	screen: boolean
	u: number
	v: number
}

function addBox(points: Point[], center: number[], size: number[], keep?: (p: Point) => boolean) {
	const half = size.map((s) => s / 2)
	for (let axis = 0; axis < 3; axis++)
		for (const sign of [-1, 1]) {
			const a = (axis + 1) % 3
			const b = (axis + 2) % 3
			const ca = Math.max(1, Math.round(size[a] / STEP))
			const cb = Math.max(1, Math.round(size[b] / STEP))
			for (let i = 0; i < ca; i++)
				for (let j = 0; j < cb; j++) {
					const pos = [0, 0, 0]
					const n = [0, 0, 0]
					pos[a] = center[a] - half[a] + (i + 0.5) * (size[a] / ca)
					pos[b] = center[b] - half[b] + (j + 0.5) * (size[b] / cb)
					pos[axis] = center[axis] + sign * half[axis]
					n[axis] = sign
					const p: Point = { x: pos[0], y: pos[1], z: pos[2], nx: n[0], ny: n[1], nz: n[2], screen: false, u: 0, v: 0 }
					if (!keep || keep(p)) points.push(p)
				}
		}
}

function buildPoints() {
	const points: Point[] = []

	const start = points.length
	addBox(points, [0, MONITOR_Y, 0], [2, 1.2, 0.12])
	for (let i = start; i < points.length; i++) {
		const p = points[i]
		if (p.nz === 1 && Math.abs(p.x) < SCREEN_W && Math.abs(p.y - MONITOR_Y) < SCREEN_H) {
			p.screen = true
			p.u = p.x / SCREEN_W
			p.v = (p.y - MONITOR_Y) / SCREEN_H
		}
	}

	addBox(points, [0, -0.51, -0.05], [0.16, 0.52, 0.1])
	addBox(points, [0, -0.8, 0.05], [0.8, 0.06, 0.5])
	addBox(points, [0, -0.8, 0.8], [1.5, 0.06, 0.45], (p) => {
		if (p.ny !== 1)
			return true
		const fx = ((p.x + 10) / 0.14) % 1
		const fz = ((p.z + 10) / 0.14) % 1
		return fx > 0.25 && fz > 0.3
	})

	return points
}

function screenValue(u: number, v: number, t: number) {
	const x = ((t * 0.35) % 2.6) - 1.3
	const line = 0.12 * Math.sin(u * 7 - t * 2) + 0.55 * Math.exp(-((u - x) ** 2) / 0.006) * Math.sin((u - x) * 40)
	let val = Math.exp(-((v - line) ** 2) / 0.012)
	const bars = 14
	const idx = Math.floor(((u + 1) / 2) * bars)
	const fu = (((u + 1) / 2) * bars) % 1
	const top = -0.9 + 0.35 * (0.5 + 0.5 * Math.sin(idx * 1.9 + t * 0.6))
	if (v > -0.95 && v < top && fu > 0.15 && fu < 0.85)
		val += 0.35
	return Math.min(1, Math.max(0.08, val))
}

export default function Computer() {
	const box = useRef<HTMLDivElement>(null)
	const canvas = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const ctx = canvas.current!.getContext("2d")!
		const points = buildPoints()
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		let w = 0
		let h = 0
		let time = 0
		let last = performance.now()
		let frame = 0

		const draw = (now: number) => {
			const el = box.current
			const cv = canvas.current
			if (!el || !cv) return
			const dt = Math.min(now - last, 50) / 1000
			last = now
			if (!reduce) time += dt

			const cw = el.clientWidth
			const ch = el.clientHeight
			const dpr = window.devicePixelRatio || 1
			if (cw !== w || ch !== h) {
				w = cw
				h = ch
				cv.width = w * dpr
				cv.height = h * dpr
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, w, h)

			const yaw = 0
			const cy = Math.cos(yaw)
			const sy = Math.sin(yaw)
			const ct = Math.cos(TILT)
			const st = Math.sin(TILT)
			const scale = Math.min(w * 0.4, h * 0.43)
			const stepPx = STEP * scale
			const cx = w / 2
			const cyy = h / 2

			ctx.fillStyle = `rgba(${COLOR}, 0.6)`
			ctx.beginPath()
			for (const p of points) {
				if (p.screen) continue
				const nx1 = p.nx * cy + p.nz * sy
				const nz1 = -p.nx * sy + p.nz * cy
				const nz2 = p.ny * st + nz1 * ct
				if (nz2 <= 0.05) continue
				const ny2 = p.ny * ct - nz1 * st
				const b = 0.2 + 0.8 * Math.max(0, nx1 * light[0] + ny2 * light[1] + nz2 * light[2])
				const r = stepPx * 0.55 * b
				if (r < 0.3) continue
				const x1 = p.x * cy + p.z * sy
				const z1 = -p.x * sy + p.z * cy
				const y2 = p.y * ct - z1 * st
				const z2 = p.y * st + z1 * ct
				const f = 1 / (1 - z2 * 0.12)
				const px = cx + x1 * scale * f
				const py = cyy - (y2 + 0.1) * scale * f
				ctx.moveTo(px + r, py)
				ctx.arc(px, py, r, 0, Math.PI * 2)
			}
			ctx.fill()

			ctx.fillStyle = `rgb(${COLOR})`
			ctx.beginPath()
			for (const p of points) {
				if (!p.screen) continue
				const nz1 = p.nz * cy
				const nz2 = nz1 * ct
				if (nz2 <= 0.05) continue
				const r = stepPx * 0.55 * screenValue(p.u, p.v, time)
				if (r < 0.3) continue
				const x1 = p.x * cy + p.z * sy
				const z1 = -p.x * sy + p.z * cy
				const y2 = p.y * ct - z1 * st
				const z2 = p.y * st + z1 * ct
				const f = 1 / (1 - z2 * 0.12)
				const px = cx + x1 * scale * f
				const py = cyy - (y2 + 0.1) * scale * f
				ctx.moveTo(px + r, py)
				ctx.arc(px, py, r, 0, Math.PI * 2)
			}
			ctx.fill()

			frame = requestAnimationFrame(draw)
		}

		draw(performance.now())
		return () => cancelAnimationFrame(frame)
	}, [])

	return (
		<div ref={box} className="relative aspect-5/4 w-full select-none">
			<canvas ref={canvas} className="size-full" />
		</div>
	)
}