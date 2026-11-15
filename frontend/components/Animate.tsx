"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

const BASE = [95, 88, 98, 84, 90, 50, 88, 82, 94, 86, 90]

export default function Animate({ children, className }: { children: React.ReactNode, className?: string }) {
	const ref = useRef<HTMLElement>(null)

	useGSAP(() => {
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-hero]", { y: 16, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12 })
			gsap.set("[data-reveal]", { y: 24, opacity: 0 })
			ScrollTrigger.batch("[data-reveal]", {
				start: "top 88%",
				once: true,
				onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.1 }),
			})

			const line = ref.current?.querySelector("[data-draw]")
			if (line)
			{
				gsap.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, delay: 0.4, ease: "power2.out" })
				const ys = [...BASE]
				const render = () => line.setAttribute("points", ys.map((y, i) => `${i * 40},${y.toFixed(1)}`).join(" "))
				const morph = gsap.timeline({ repeat: -1, delay: 2.4 })
				for (let f = 0; f < 3; f++)
					morph.to(ys, { endArray: BASE.map((y) => y + gsap.utils.random(-9, 9)), duration: 1.6, ease: "sine.inOut", onUpdate: render })
				morph.to(ys, { endArray: BASE, duration: 1.6, ease: "sine.inOut", onUpdate: render })
			}

			const sweep = gsap.timeline({ repeat: -1, repeatRefresh: true, delay: 1.5 })
			gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
				const ms = row.querySelector<HTMLElement>("[data-ms]")
				sweep.fromTo(row, { backgroundColor: "rgba(255,255,255,0.05)" }, { backgroundColor: "rgba(255,255,255,0)", duration: 1.4, ease: "power2.out" })
				if (ms) {
					const base = Number(ms.dataset.ms)
					const o = { v: base }
					sweep.to(o, { v: () => base * gsap.utils.random(0.85, 1.15), duration: 0.6, ease: "power1.inOut", onUpdate: () => { ms.textContent = `${Math.round(o.v)} ms` } }, "<")
				}
				sweep.to({}, { duration: 0.6 })
			})
		})
	}, { scope: ref })

	return <main ref={ref} className={className}>{children}</main>
}