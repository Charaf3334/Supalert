"use client"

import { useEffect, useRef, useState } from "react"
import { IconClock, IconPlayerPause, IconWorld } from "@tabler/icons-react"

type Status = "PENDING" | "UP" | "DOWN" | "PAUSED"

interface Item
{
	name: string
	url: string
	interval: number
	status: Status
	ms: number | null
	age: number | null
}

const status_text: Record<Status, string> = {
	PENDING: "text-neutral-400",
	UP: "text-green-500",
	DOWN: "text-red-500",
	PAUSED: "text-yellow-500",
}

const status_labels: Record<Status, string> = {
	PENDING: "Checking",
	UP: "Operational",
	DOWN: "Down",
	PAUSED: "Paused",
}

const filters = { ALL: "All", ...status_labels }

const initial: Item[] = [
	{ name: "Marketing site", url: "https://example.com", interval: 5, status: "UP", ms: 142, age: 2 },
	{ name: "Public API", url: "https://api.example.com/health", interval: 1, status: "UP", ms: 87, age: 0 },
	{ name: "Checkout", url: "https://shop.example.com", interval: 5, status: "DOWN", ms: 1240, age: 3 },
	{ name: "Staging", url: "https://staging.example.com", interval: 10, status: "PAUSED", ms: 210, age: 40 },
	{ name: "Docs site", url: "https://docs.example.com", interval: 1, status: "PENDING", ms: null, age: null },
]

const timeAgo = (age: number | null) => {
	if (age === null)
		return "Not checked yet"
	if (age === 0)
		return "Checked just now"
	return `Checked ${age} min ago`
}

const DashboardDemo = () => {
	const [items, setItems] = useState<Item[]>(initial)
	const [filter, setFilter] = useState<keyof typeof filters>("ALL")
	const tick = useRef(0)

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
			return
		const id = window.setInterval(() => {
			tick.current += 1
			const t = tick.current
			setItems((list) => list.map((s) => {
				if (s.status === "PAUSED")
					return s
				if (t % s.interval !== 0)
					return { ...s, age: s.age === null ? null : s.age + 1 }
				const base = s.name === "Checkout" ? (s.status === "DOWN" ? 190 : 1240) : (s.ms ?? 120)
				const status: Status = s.name === "Checkout" ? (s.status === "DOWN" ? "UP" : "DOWN") : "UP"
				const ms = Math.max(40, Math.round(base + (Math.random() - 0.5) * 30))
				return { ...s, status, ms, age: 0 }
			}))
		}, 3500)
		return () => window.clearInterval(id)
	}, [])

	const visible = filter === "ALL" ? items : items.filter((s) => s.status === filter)

	return (
		<div>
			<div className="flex flex-wrap gap-2">
				{(Object.keys(filters) as (keyof typeof filters)[]).map((key) => (
					<button key={key} onClick={() => setFilter(key)} className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${filter === key ? "border-white/30 bg-white/10 text-white" : "border-white/10 text-neutral-400 hover:bg-white/5 hover:text-white"}`}>
						{filters[key]}
					</button>
				))}
			</div>
			{visible.length === 0 ? (
				<div className="mt-4 rounded-lg border border-dashed border-white/10 px-6 py-12 text-center">
					<p className="text-sm text-white">No matching services</p>
					<p className="mt-1 text-sm text-neutral-400">None of your services match this filter.</p>
				</div>
			) : (
				<ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{visible.map((s) => (
						<li key={s.name} className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/2 text-left">
							<div className="flex-1 space-y-2 px-5 py-5">
								<div className="flex items-center justify-between gap-3">
									<div className="flex min-w-0 items-center gap-2.5">
										<IconWorld size={20} stroke={1.5} className="shrink-0 text-neutral-500" />
										<p className="truncate text-sm font-medium text-white">{s.name}</p>
									</div>
									<span className={`shrink-0 text-xs font-medium ${status_text[s.status]}`}>{status_labels[s.status]}</span>
								</div>
								<p className="truncate text-sm text-neutral-400">{s.url}</p>
								<p className="text-xs text-neutral-500">
									Avg response: <span className="tabular-nums text-neutral-300">{s.ms === null ? "No data yet" : `${s.ms} ms`}</span>
								</p>
							</div>
							<div className="flex items-center gap-3 border-t border-white/10 bg-white/2 px-5 py-3 text-xs text-neutral-500">
								<span className={`flex shrink-0 items-center gap-1 ${s.status === "PAUSED" ? "text-yellow-500" : ""}`}>
									{s.status === "PAUSED" ? <IconPlayerPause size={14} stroke={1.5} /> : <IconClock size={14} stroke={1.5} />}
									{s.status === "PAUSED" ? "Paused" : `Every ${s.interval} min`}
								</span>
								{s.status !== "PAUSED" && <span className="truncate">{timeAgo(s.age)}</span>}
							</div>
						</li>
					))}
				</ul>
			)}
			<p className="mt-4 text-center text-xs text-neutral-500">Simulated data. Try the filters.</p>
		</div>
	)
}

export default DashboardDemo