"use client"

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function TocProgress({ items, target }: { items: { id: string, label: string }[], target: string }) {
	const ref = useRef<HTMLUListElement>(null)
	const line = useRef<HTMLSpanElement>(null)

	useGSAP(() => {
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.fromTo(line.current, { scaleY: 0 }, {
				scaleY: 1,
				ease: "none",
				scrollTrigger: {
					trigger: target,
					start: "top 30%",
					end: "max",
					scrub: 0.3,
					invalidateOnRefresh: true,
				},
			})
			const refresh = () => ScrollTrigger.refresh()
			window.addEventListener("load", refresh)
			document.fonts?.ready.then(refresh)
			return () => window.removeEventListener("load", refresh)
		})
		mm.add("(prefers-reduced-motion: reduce)", () => {
			gsap.set(line.current, { scaleY: 1 })
		})
	}, { scope: ref })

	return (
		<ul ref={ref} className="relative mt-3 space-y-1 border-l border-white/10 text-sm">
			<span ref={line} className="absolute -left-px top-0 h-full w-px origin-top scale-y-0 bg-brand-light" />
			{items.map((t) => (
				<li key={t.id}>
					<a href={`#${t.id}`} className="block py-1 pl-4 text-neutral-400 transition-colors hover:text-white">
						{t.label}
					</a>
				</li>
			))}
		</ul>
	)
}