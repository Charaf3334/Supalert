"use client"

import { useEffect, useRef, useState } from "react"
import { IconActivity, IconBell, IconMail, IconServer, IconWorld } from "@tabler/icons-react"

const LAND = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4AP/gAAAAAAAAAAAAAAAAAAAAAAAX/z///+AAAAAAAABAAAAAAAAAAAAAYd8P///wAA+AAAAAA8AAAAAAAAAAAwAnw////4AAIAAAAAAGAAAAAAAAAAADivwAf//wAAAAADAAf/wAHYAAAAAADoi3sAP//gAAAAAMAD///sAAAAgBgACfwz/AD/+gAAA4AEHf///+/8gBAP/7/nJdjwD/+AAAH/AA7f///////f4P//////h8H/gAAAf/6//f////////Mf/////9H4D8AeAA+ev///////////AP/////4A0B4AAAD5/////////////Af3////gHgA4AAAH5///////////LwAHgH///gHkAAAAAH4/////////+CIAABAB///4D+AAAAGCx/////////4A8AAIAAf///n/gAAAOCD/////////wA4AAAAAf///n/wAAAbP///////////AgAAAAAP/////wAAADf//////////9AAAAAAAF////0YAAAB///////////9AAAAAAAD////8EAAAB///////////5AAAAAAAD////2AAAAB/f5fP//////wAAAAAAAD////gAAAAfxnwPP//////jAAAAAAAD////AAAAAPCb3/n/////+CAAAAAAAD///8AAAAAfALf/n////+ECAAAAAAAB///8AAAAAGHQP/n/////mMAAAAAAAA///8AAAAAH+Ai///////E8AAAAAAAAf//wAAAAAP/AA///////BgAAAAAAAAP//gAAAAAf/73///////gAAAAAAAAAD/AQAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAB///+f0H////AAAAAAAAAAAeAwAAAAD////f/B///8gAAAAAAAAAAeGEAAAAH////v+B/z/AAAAAAAAAAAAPMAgAAAD////n+A/B+gAAAAAAAAAAAD8AAAAAD////n4AeB/AgAAAAAAAAAAAPAAAAAH////3gAcAfAgAAAAAAAAAAADAAAAAD////6AAcAfggAAAAAAAAAAABDwAAAD////8wAMATAIAAAAAAAAAAAAr/AAAB/////gAKASAAAAAAAAAAAAAAH/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAaH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAYegAAAAAAAAAAAAP//gAAAD//4AAAAMeBgAAAAAAAAAAAP//8AAAB//wAAAAGdiuAAAAAAAAAAAf///AAAA//wAAAACAQHgAAAAAAAAAAP///gAAA//wAAAABwAHwgAAAAAAAAAH///AAAA//wAAAAACIDQIAAAAAAAAAH//+AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//wgAAAAAPxgBAAAAAAAAAA//8AAAA//jgAAAAAf5gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4CAAAAAAAAAAf/wAAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAAf/AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAH4AIAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB+AAAAAAAAAAAAAAAAAAAGAAAAAAAAB6AAAAAAAAAAAAAAAAAwAMAAAAAAAAA8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAACAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAeAAIP+f/gAAAAAAAAAAAMAAAAAAABP/+H//////AAAAAAAAAAA+AAAAAf////8////////AAAAAAAOEAPAAAB///////////////gAAAP//T//8AAAH//////////////+AAAH/////4AAAH///////////////8AAE//////4ABw////////////////8AAAD//////gCA////////////////wAAAf/////////////////////////+A/4A///////////////////////////////////////////////////////////////////////////////////////"

const COLOR = "52, 211, 153"
const STEP = 1.8
const TILT = 0.35
const SPEED = 0.08

const pins = [
	{ lat: 33.6, lng: -7.6, icon: IconServer, filled: true, title: "api.example.com", text: "Responded in 128 ms" },
	{ lat: 50.1, lng: 8.7, icon: IconMail, filled: false, title: "blog.example.com is down", text: "Alert email sent" },
	{ lat: 40.7, lng: -74, icon: IconActivity, filled: true, title: "app.example.com", text: "Responded in 214 ms" },
	{ lat: -23.5, lng: -46.6, icon: IconBell, filled: false, title: "blog.example.com", text: "Back online" },
	{ lat: 35.7, lng: 139.7, icon: IconWorld, filled: true, title: "api.example.com", text: "Responded in 96 ms" },
	{ lat: -33.9, lng: 151.2, icon: IconServer, filled: false, title: "app.example.com", text: "Responded in 187 ms" },
]

function buildDots() {
	const bin = atob(LAND)
	const dots: number[] = []
	for (let lat = -88; lat <= 88; lat += STEP) {
		const n = Math.round((360 * Math.cos((lat * Math.PI) / 180)) / STEP)
		for (let k = 0; k < n; k++) {
			const lng = -180 + (k + 0.5) * (360 / n)
			const row = Math.min(89, Math.floor((90 - lat) / 2))
			const col = Math.min(179, Math.floor((lng + 180) / 2))
			const i = row * 180 + col
			if ((bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) dots.push(lat, lng)
		}
	}
	return dots
}

function buildLines() {
	const lines: number[][][] = []
	for (let lat = -60; lat <= 60; lat += 30) {
		const line = []
		for (let lng = -180; lng <= 180; lng += 6) line.push([lat, lng])
		lines.push(line)
	}
	for (let lng = -180; lng < 180; lng += 30) {
		const line = []
		for (let lat = -90; lat <= 90; lat += 6) line.push([lat, lng])
		lines.push(line)
	}
	return lines
}

export default function Globe() {
	const box = useRef<HTMLDivElement>(null)
	const canvas = useRef<HTMLCanvasElement>(null)
	const pinEls = useRef<(HTMLDivElement | null)[]>([])
	const depth = useRef<number[]>([])
	const phi = useRef(0.12)
	const dragging = useRef(false)
	const lastX = useRef(0)
	const [active, setActive] = useState(-1)

	useEffect(() => {
		const ctx = canvas.current!.getContext("2d")!
		const dots = buildDots()
		const lines = buildLines()
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		let size = 0
		let last = performance.now()
		let frame = 0

		const project = (lat: number, lng: number) => {
			const a = (lat * Math.PI) / 180
			const l = (lng * Math.PI) / 180 + phi.current
			const x = Math.cos(a) * Math.sin(l)
			const y = Math.sin(a)
			const z = Math.cos(a) * Math.cos(l)
			return [x, y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)]
		}

		const draw = (now: number) => {
			const el = box.current
			const cv = canvas.current
			if (!el || !cv) return
			const dt = Math.min(now - last, 50) / 1000
			last = now
			if (!dragging.current && !reduce) phi.current += SPEED * dt

			const w = box.current!.clientWidth
			const dpr = window.devicePixelRatio || 1
			if (w !== size) {
				size = w
				canvas.current!.width = w * dpr
				canvas.current!.height = w * dpr
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, w, w)
			const c = w / 2
			const R = w * 0.45

			ctx.strokeStyle = "rgba(255, 255, 255, 0.07)"
			ctx.lineWidth = 1
			ctx.beginPath()
			ctx.arc(c, c, R, 0, Math.PI * 2)
			for (const line of lines) {
				let pen = false
				for (const [lat, lng] of line) {
					const [x, y, z] = project(lat, lng)
					if (z <= 0) {
						pen = false
						continue
					}
					if (pen) ctx.lineTo(c + x * R, c - y * R)
					else ctx.moveTo(c + x * R, c - y * R)
					pen = true
				}
			}
			ctx.stroke()

			ctx.fillStyle = `rgb(${COLOR})`
			const s = Math.max(1.2, R * 0.0105)
			for (let i = 0; i < dots.length; i += 2) {
				const [x, y, z] = project(dots[i], dots[i + 1])
				if (z > 0) ctx.fillRect(c + x * R - s / 2, c - y * R - s / 2, s, s)
			}

			pins.forEach((p, i) => {
				const el = pinEls.current[i]
				if (!el) return
				const [x, y, z] = project(p.lat, p.lng)
				depth.current[i] = z
				el.style.transform = `translate(${c + x * R}px, ${c - y * R}px)`
				el.style.opacity = z > 0.25 ? "1" : "0"
				el.dataset.side = x > 0 ? "left" : "right"
			})

			frame = requestAnimationFrame(draw)
		}

		draw(performance.now())
		return () => cancelAnimationFrame(frame)
	}, [])

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>
		let on = false
		let previous = -1
		const tick = () => {
			on = !on
			if (on) {
				let best = -1
				depth.current.forEach((z, i) => {
					if (i !== previous && z > 0.5 && (best < 0 || z > depth.current[best])) best = i
				})
				if (best < 0) on = false
				else previous = best
				setActive(best)
			} else {
				setActive(-1)
			}
			timer = setTimeout(tick, on ? 3200 : 900)
		}
		tick()
		return () => clearTimeout(timer)
	}, [])

	return (
		<div
			ref={box}
			className="relative aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
			onPointerDown={(e) => {
				dragging.current = true
				lastX.current = e.clientX
				e.currentTarget.setPointerCapture(e.pointerId)
			}}
			onPointerMove={(e) => {
				if (!dragging.current) return
				phi.current += (e.clientX - lastX.current) / 150
				lastX.current = e.clientX
			}}
			onPointerUp={() => (dragging.current = false)}
			onPointerCancel={() => (dragging.current = false)}
		>
			<canvas ref={canvas} className="size-full" />
			{pins.map((p, i) => (
				<div
					key={i}
					ref={(el) => {
						pinEls.current[i] = el
					}}
					data-side="right"
					className="group pointer-events-none absolute left-0 top-0 opacity-0 transition-opacity duration-500"
				>
					<div
						className={`relative flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full md:size-10 ${
							p.filled ? "bg-brand-light text-neutral-950" : "border border-white/15 bg-neutral-900 text-brand-light"
						}`}
					>
						{active === i && <span className="absolute inset-0 animate-ping rounded-full border border-brand-light" />}
						<p.icon size={18} stroke={1.5} />
						<div
							className={`absolute left-full top-1/2 ml-3 w-40 -translate-y-1/2 transition-opacity duration-500 group-data-[side=left]:left-auto group-data-[side=left]:right-full group-data-[side=left]:ml-0 group-data-[side=left]:mr-3 md:w-44 ${
								active === i ? "opacity-100" : "opacity-0"
							}`}
						>
							<span className="absolute right-full top-1/2 w-3 border-t border-dashed border-brand-light group-data-[side=left]:left-full group-data-[side=left]:right-auto" />
							<div className="relative border border-dashed border-white/25 bg-neutral-950 px-3 py-2 text-left">
								<span className="absolute -left-px -top-px size-2 border-l border-t border-brand-light" />
								<span className="absolute -bottom-px -right-px size-2 border-b border-r border-brand-light" />
								<p className="text-sm font-medium text-brand-light">{p.title}</p>
								<p className="mt-0.5 text-xs text-neutral-400">{p.text}</p>
							</div>
						</div>
					</div>
				</div>
			))}
		</div>
	)
}