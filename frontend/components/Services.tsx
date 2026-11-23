"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { IconClock, IconPencil, IconPlus, IconX, IconTrash, IconPlayerPause } from "@tabler/icons-react"
import Input from "@/components/Input"
import { User } from "@/lib/auth"
import ServicesSkeleton from "./ServicesSkeleton"
import ServiceFavicon from "./ServiceFavicon"
import { formatWaiting } from "@/lib/formatWaiting"

gsap.registerPlugin(useGSAP)

interface Service
{
	id: string
	name: string
	url: string
	interval_minutes: number
	is_paused: boolean
	status: "PENDING" | "UP" | "DOWN"
	last_checked_at: string | null
	avg_response_ms: number | null
	favicon_url: string | null
	down_since: string | null
}

interface CachedPage
{
	services: Service[]
	total_pages: number
}

const status_text = {
	PENDING: "text-neutral-400",
	UP: "text-green-500",
	DOWN: "text-red-500",
	PAUSED: "text-yellow-500",
}

const status_labels = {
	PENDING: "Checking",
	UP: "Operational",
	DOWN: "Down",
	PAUSED: "Paused",
}

const filter_labels = { ALL: "All", ...status_labels }

const getBadge = (service: Service) => service.is_paused ? "PAUSED" : service.status

const timeAgo = (date: string | null) => {
	if (!date)
		return "Not checked yet"
	const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
	if (seconds < 60)
		return "Checked just now"
	const minutes = Math.floor(seconds / 60)
	if (minutes < 60)
		return `Checked ${minutes} min ago`
	const hours = Math.floor(minutes / 60)
	if (hours < 24)
		return `Checked ${hours} h ago`
	return `Checked ${Math.floor(hours / 24)} d ago`
}

const downFor = (date: string) => {
	const minutes = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 60_000))
	if (minutes < 60)
		return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	if (hours < 24)
		return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`
	const days = Math.floor(hours / 24)
	return hours % 24 ? `${days} d ${hours % 24} h` : `${days} d`
}

const formatResponse = (ms: number | null) => {
	if (ms === null)
		return "No data yet"
	if (ms < 1000)
		return `${Math.round(ms)} ms`
	return `${(ms / 1000).toFixed(2)} s`
}

const isValidInterval = (value: string) => {
	if (!/^\d+$/.test(value))
		return false
	const n = Number(value)
	return n >= 1 && n <= 1440
}

const isValidUrl = (value: string) => {
	try
	{
		const url = new URL(value)
		return url.protocol === "http:" || url.protocol === "https:"
	}
	catch
	{
		return false
	}
}

const isPrivateHost = (value: string) => {
	const host = new URL(value).hostname.toLowerCase().replace(/^\[|\]$/g, "")
	if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal"))
		return true
	if (host.includes(":"))
		return host === "::" || host === "::1" || host.startsWith("::ffff:") || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")
	const parts = host.split(".").map(Number)
	if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n)))
		return false
	const [a, b] = parts
	return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)
}

const Services = ({ user }: { user: User }) => {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const rawPage = parseInt(searchParams.get("page") ?? "", 10)
	const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1
	const rawFilter = searchParams.get("status") ?? "ALL"
	const filter = (rawFilter in filter_labels ? rawFilter : "ALL") as keyof typeof filter_labels

	const ref = useRef<HTMLDivElement>(null)
	const [services, setServices] = useState<Service[]>([])
	const [loading, setLoading] = useState<boolean>(true)
	const [modalOpen, setModalOpen] = useState<boolean>(false)
	const [editing, setEditing] = useState<Service | null>(null)
	const [name, setName] = useState<string>("")
	const [url, setUrl] = useState<string>("")
	const [interval, setInterval] = useState<string>("")
	const [paused, setPaused] = useState<boolean>(false)
	const [saving, setSaving] = useState<boolean>(false)
	const [nameError, setNameError] = useState<string>("")
	const [urlError, setUrlError] = useState<string>("")
	const [intervalError, setIntervalError] = useState<string>("")
	const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
	const [removing, setRemoving] = useState<boolean>(false)
	const [, setTick] = useState<number>(0)
	const [totalPages, setTotalPages] = useState<number>(1)
	const [refresh, setRefresh] = useState<number>(0)
	const cache = useRef<Record<string, CachedPage>>({})
	const [faviconVersions, setFaviconVersions] = useState<Record<string, number>>({})
	const closing = useRef<boolean>(false)

	const buildUrl = (nextPage: number, nextFilter: keyof(typeof filter_labels)) => {
		const params = new URLSearchParams(searchParams.toString())
		if (nextFilter !== "ALL")
			params.set("status", nextFilter)
		else
			params.delete("status")
		if (nextPage > 1)
			params.set("page", String(nextPage))
		else
			params.delete("page")
		return `${pathname}?${params.toString()}`
	}

	const navigate = (nextPage: number, nextFilter: keyof(typeof filter_labels), replace: boolean = false) => {
		const next = buildUrl(nextPage, nextFilter)
		if (replace)
			window.history.replaceState(null, "", next)
		else
			window.history.pushState(null, "", next)
	}

	useGSAP(() => {
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-services]", { y: 16, opacity: 0, duration: 0.7, ease: "power3.out" })
		})
	}, { scope: ref })

	useGSAP(() => {
		if (loading)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-card]", { y: 16, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12 })
		})
	}, { scope: ref, dependencies: [loading] })

	useGSAP(() => {
		if (!modalOpen && !deleteTarget)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-overlay]", { opacity: 0, duration: 0.2, ease: "power1.out" })
			gsap.from("[data-panel]", { y: 12, scale: 0.97, opacity: 0, duration: 0.3, ease: "power3.out" })
		})
	}, { scope: ref, dependencies: [modalOpen, deleteTarget] })

	useEffect(() => {
		const key = `${filter}:${page}`
		const cached = cache.current[key]
		if (cached)
		{
			setServices(cached.services)
			setTotalPages(cached.total_pages)
			setLoading(false)
			return
		}
		let active = true
		const fetchServices = async () => {
			setLoading(true)
			try
			{
				const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/services?page=${page}${filter !== "ALL" ? `&status=${filter}` : ""}`, {
					credentials: "include",
				})
				const data = await res.json()
				if (!active)
					return
				if (!res.ok)
				{
					toast.error(data.message)
					return
				}
				if (page > data.total_pages)
				{
					navigate(data.total_pages, filter, true)
					return
				}
				cache.current[key] = { services: data.services, total_pages: data.total_pages }
				setServices(data.services)
				setTotalPages(data.total_pages)
			}
			catch
			{
				if (active)
					toast.error("Could not load your services, try again later.")
			}
			finally
			{
				if (active)
					setLoading(false)
			}
		}
		fetchServices()
		return () => { active = false }
	}, [page, filter, refresh])

	useEffect(() => {
		const source = new EventSource(`${process.env.NEXT_PUBLIC_BACKEND_URL}/services/stream`, { withCredentials: true })
		let opened = false
		source.onopen = () => {
			if (opened)
			{
				cache.current = {}
				setRefresh((r) => r + 1)
			}
			opened = true
		}
		source.onmessage = (e) => {
			const update = JSON.parse(e.data)
			const apply = (list: Service[]) => list.map((s) => (s.id === update.id ? { ...s, status: update.status, last_checked_at: update.last_checked_at, avg_response_ms: update.avg_response_ms, favicon_url: update.favicon_url, down_since: update.down_since } : s))
			for (const key of Object.keys(cache.current))
				cache.current[key] = { ...cache.current[key], services: apply(cache.current[key].services) }
			setServices(apply)
			setFaviconVersions((v) => ({ ...v, [update.id]: (v[update.id] ?? 0) + 1 }))
		}
		return () => source.close()
	}, [])

	useEffect(() => {
		const id = window.setInterval(() => setTick((t) => t + 1), 10000)
		return () => window.clearInterval(id)
	}, [])

	useEffect(() => {
		if (!modalOpen)
			return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape")
				closeModal()
		}
		window.addEventListener("keydown", onKeyDown)
		return () => window.removeEventListener("keydown", onKeyDown)
	}, [modalOpen, saving])

	const resetForm = () => {
		setEditing(null)
		setName("")
		setUrl("")
		setInterval("")
		setPaused(false)
		setNameError("")
		setUrlError("")
		setIntervalError("")
	}

	const animateOut = (onDone: () => void) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		{
			onDone()
			return
		}
		const q = gsap.utils.selector(ref)
		gsap.timeline({ onComplete: onDone })
			.to(q("[data-overlay]"), { opacity: 0, duration: 0.2, ease: "power1.in" }, 0)
			.to(q("[data-panel]"), { y: 12, scale: 0.97, opacity: 0, duration: 0.2, ease: "power3.in" }, 0)
	}

	const hideModal = () => {
		if (closing.current)
			return
		closing.current = true
		animateOut(() => {
			closing.current = false
			setModalOpen(false)
			resetForm()
		})
	}

	const closeModal = () => {
		if (saving)
			return
		hideModal()
	}

	const hideDelete = () => {
		if (closing.current)
			return
		closing.current = true
		animateOut(() => {
			closing.current = false
			setDeleteTarget(null)
		})
	}

	const openEdit = (service: Service) => {
		setEditing(service)
		setName(service.name)
		setUrl(service.url)
		setInterval(String(service.interval_minutes))
		setPaused(service.is_paused)
		setModalOpen(true)
	}

	const saveService = async () => {
		if (closing.current)
			return
		let hasError = false
		if (!name.trim())
		{
			setNameError("You have to provide a name for the service")
			hasError = true
		}
		if (!url.trim())
		{
			setUrlError("You have to provide a URL to monitor")
			hasError = true
		}
		else if (!isValidUrl(url))
		{
			setUrlError("Please enter a valid URL to monitor")
			hasError = true
		}
		else if (isPrivateHost(url))
		{
			setUrlError("This URL points to a private or internal address")
			hasError = true
		}
		if (interval && !isValidInterval(interval))
		{
			setIntervalError("Please enter a number of minutes between 1 and 1440")
			hasError = true
		}
		if (hasError)
			return
		setSaving(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/services${editing ? `/${editing.id}` : ""}`, {
				method: editing ? "PATCH" : "POST",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name,
					url,
					interval_minutes: interval ? Number(interval) : undefined,
					is_paused: editing ? paused : undefined,
				}),
			})
			if (res.status === 429)
			{
				const seconds = parseInt(res.headers.get("Retry-After") ?? "", 10)
				toast.error(Number.isFinite(seconds) && seconds > 0 ? `Too many requests. Please try again in ${formatWaiting(seconds)}.` : "Too many requests. Please try again in a few minutes.")
				return
			}
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success(data.message)
			cache.current = {}
			if (editing)
				setRefresh((r) => r + 1)
			else
			{
				navigate(1, "ALL")
				setRefresh((r) => r + 1)
			}
			hideModal()
		}
		catch
		{
			toast.error("An error occurred, try again later.")
		}
		finally
		{
			setSaving(false)
		}
	}

	const deleteService = async () => {
		if (!deleteTarget || closing.current)
			return
		setRemoving(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/services/${deleteTarget.id}`, {
				method: "DELETE",
				credentials: "include",
			})
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success(data.message)
			cache.current = {}
			setRefresh((r) => r + 1)
			hideDelete()
		}
		catch
		{
			toast.error("An error occurred, try again later.")
		}
		finally
		{
			setRemoving(false)
		}
	}

	const hasChanges = !editing || name.trim() !== editing.name || url.trim() !== editing.url || (interval !== "" && Number(interval) !== editing.interval_minutes) || paused !== editing.is_paused

	return (
		<div ref={ref} className="w-full space-y-8">
			<div data-services className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold text-white">My Services</h1>
					<p className="mt-1 text-sm text-neutral-400">Websites and services you are monitoring.</p>
				</div>
				<button onClick={() => setModalOpen(true)} className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-brand-light px-4 py-2 text-sm font-medium whitespace-nowrap text-black transition-opacity hover:opacity-90 sm:w-auto">
					<IconPlus size={16} stroke={2} />
					Add service
				</button>
			</div>
			<div data-services className="flex flex-wrap gap-2">
				{(Object.keys(filter_labels) as (keyof typeof filter_labels)[]).map((key) => (
					<button key={key} onClick={() => navigate(1, key)} className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${filter === key ? "border-white/30 bg-white/10 text-white" : "border-white/10 text-neutral-400 hover:bg-white/5 hover:text-white"}`}>
						{filter_labels[key]}
					</button>
				))}
			</div>
			{loading ? (
				<ServicesSkeleton />
			) : services.length === 0 ? (
				<div data-card className="rounded-lg border border-dashed border-white/10 px-6 py-12 text-center">
					{filter === "ALL" ? (
						<>
							<p className="text-sm text-white">No services yet</p>
							<p className="mt-1 text-sm text-neutral-400">Add your first service and we will alert you when it goes down.</p>
						</>
					) : (
						<>
							<p className="text-sm text-white">No matching services</p>
							<p className="mt-1 text-sm text-neutral-400">None of your services match this filter.</p>
						</>
					)}
				</div>
			) : (
				<ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{services.map((service) => {
						const badge = getBadge(service)
						return (
							<li key={service.id} data-card className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/2 transition-colors hover:border-white/20">
								<div className="flex-1 space-y-2 px-5 py-5">
									<div className="flex items-center justify-between gap-3">
										<div className="flex min-w-0 items-center gap-2.5">
											<ServiceFavicon src={service.favicon_url} down={service.status === "DOWN" && !service.is_paused} version={faviconVersions[service.id] ?? 0} />
											<p className="truncate text-sm font-medium text-white">{service.name}</p>
										</div>
										<span className={`shrink-0 text-xs font-medium ${status_text[badge]}`}>{status_labels[badge]}</span>
									</div>
									<a href={service.url} target="_blank" rel="noopener noreferrer" className="inline-block max-w-full truncate align-top text-sm text-neutral-400 transition-colors hover:text-white hover:underline">
										{service.url}
									</a>
									<p className="text-xs text-neutral-500">Avg response: <span className="text-neutral-300">{formatResponse(service.avg_response_ms)}</span></p>
									{badge === "DOWN" && service.down_since && (
										<p className="text-xs text-neutral-500">Down for <span className="text-red-500">{downFor(service.down_since)}</span></p>
									)}
								</div>
								<div className="flex items-center justify-between gap-3 border-t border-white/10 bg-white/2 px-5 py-3">
									<div className="flex min-w-0 items-center gap-3 text-xs text-neutral-500">
										<span className={`flex shrink-0 items-center gap-1 ${service.is_paused ? "text-yellow-500" : ""}`}>
											{service.is_paused ? <IconPlayerPause size={14} stroke={1.5} /> : <IconClock size={14} stroke={1.5} />}
											{service.is_paused ? "Paused" : `Every ${service.interval_minutes} min`}
										</span>
										{!service.is_paused && <span className="truncate">{timeAgo(service.last_checked_at)}</span>}
									</div>
									<div className="flex shrink-0 items-center gap-1">
										<button onClick={() => openEdit(service)} aria-label={`Edit ${service.name}`} className="shrink-0 cursor-pointer rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white">
											<IconPencil size={16} stroke={1.5} />
										</button>
										<button onClick={() => setDeleteTarget(service)} aria-label={`Delete ${service.name}`} className="shrink-0 cursor-pointer rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-500">
											<IconTrash size={16} stroke={1.5} />
										</button>
									</div>
								</div>
							</li>
						)
					})}
				</ul>
			)}
			{totalPages > 1 && (
				<div className="flex items-center justify-center gap-3">
					<button onClick={() => navigate(page - 1, filter)} disabled={page === 1 || loading} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
						Previous
					</button>
					<span className="text-sm text-neutral-400">Page {page} of {totalPages}</span>
					<button onClick={() => navigate(page + 1, filter)} disabled={page === totalPages || loading} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
						Next
					</button>
				</div>
			)}
			{modalOpen && (
				<div data-overlay onClick={closeModal} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
					<div data-panel onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-background">
						<div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
							<h2 className="text-sm font-medium text-white">{editing ? "Edit service" : "Add a service"}</h2>
							<button onClick={closeModal} className="cursor-pointer text-neutral-400 transition-colors hover:text-white">
								<IconX size={18} stroke={1.5} />
							</button>
						</div>
						<div className="space-y-4 px-6 py-6">
							<div>
								<p className="mb-2 text-sm text-neutral-400">Name</p>
								<Input name="name" placeholder="My website" maxLength={60} value={name} onChange={(e) => { setName(e.target.value); setNameError("") }} error={nameError} />
							</div>
							<div>
								<p className="mb-2 text-sm text-neutral-400">URL</p>
								<Input name="url" placeholder="https://example.com" maxLength={2048} value={url} onChange={(e) => { setUrl(e.target.value); setUrlError("") }} error={urlError} />
							</div>
							<div>
								<p className="mb-2 text-sm text-neutral-400">Check every (minutes)</p>
								<Input name="interval_minutes" type="number" placeholder="5" value={interval} onChange={(e) => { setInterval(e.target.value); setIntervalError("") }} error={intervalError} />
							</div>
							{editing && (
								<div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
									<span className="text-sm text-neutral-400">Active</span>
									<button type="button" role="switch" aria-checked={!paused} aria-label="Active" onClick={() => setPaused(!paused)} className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${paused ? "bg-white/10" : "bg-emerald-700"}`}>
										<span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${paused ? "translate-x-0" : "translate-x-5"}`} />
									</button>
								</div>
							)}
						</div>
						<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
							<button onClick={closeModal} disabled={saving} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
								Cancel
							</button>
							<button onClick={saveService} disabled={saving || !hasChanges} className="cursor-pointer rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
								{saving ? "Saving..." : editing ? "Save changes" : "Add service"}
							</button>
						</div>
					</div>
				</div>
			)}
			{deleteTarget && (
				<div data-overlay onClick={() => !removing && hideDelete()} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
					<div data-panel onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-background">
						<div className="space-y-2 px-6 py-6">
							<h2 className="text-sm font-medium text-white">Delete service</h2>
							<p className="text-sm text-neutral-400">Are you sure you want to delete <span className="text-white">{deleteTarget.name}</span>? We will stop monitoring it and this cannot be undone.</p>
						</div>
						<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
							<button onClick={hideDelete} disabled={removing} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
								Cancel
							</button>
							<button onClick={deleteService} disabled={removing} className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
								{removing ? "Deleting..." : "Delete"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default Services