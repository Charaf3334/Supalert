"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { IconClock, IconPencil, IconPlus, IconX } from "@tabler/icons-react"
import Input from "@/components/Input"
import { User } from "@/lib/auth"
import ServicesSkeleton from "./ServicesSkeleton"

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
}

const status_styles = {
	PENDING: "border-neutral-500/30 bg-neutral-500/10 text-neutral-400",
	UP: "border-green-500/30 bg-green-500/10 text-green-500",
	DOWN: "border-red-500/30 bg-red-500/10 text-red-500",
	PAUSED: "border-yellow-500/30 bg-yellow-500/10 text-yellow-500",
}

const status_dots = {
	PENDING: "bg-neutral-500",
	UP: "bg-green-500",
	DOWN: "bg-red-500",
	PAUSED: "bg-yellow-500",
}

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

const isValidInterval = (value: string) => {
	if (!/^\d+$/.test(value))
		return false
	const n = Number(value)
	return n >= 1 && n <= 1400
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

const Services = ({ user }: { user: User }) => {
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
		if (!modalOpen)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-overlay]", { opacity: 0, duration: 0.2, ease: "power1.out" })
			gsap.from("[data-panel]", { y: 12, scale: 0.97, opacity: 0, duration: 0.3, ease: "power3.out" })
		})
	}, { scope: ref, dependencies: [modalOpen] })

	useEffect(() => {
		const fetchServices = async () => {
			try
			{
				const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/services`, {
					credentials: "include",
				})
				const data = await res.json()
				if (!res.ok)
				{
					toast.error(data.message)
					return
				}
				setServices(data.services)
			}
			catch
			{
				toast.error("Could not load your services, try again later.")
			}
			finally
			{
				setLoading(false)
			}
		}
		fetchServices()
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

	const closeModal = () => {
		if (saving)
			return
		setModalOpen(false)
		resetForm()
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
		if (interval && !isValidInterval(interval))
		{
			setIntervalError("Please enter a number of minutes between 1 and 1400")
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
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			if (editing)
			{
				toast.success("Service updated.")
				setServices((prev) => prev.map((s) => (s.id === data.service.id ? data.service : s)))
			}
			else
			{
				toast.success("Service added.")
				setServices((prev) => [data.service, ...prev])
			}
			setModalOpen(false)
			resetForm()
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
			{loading ? (
				<ServicesSkeleton />
			) : services.length === 0 ? (
				<div data-card className="rounded-lg border border-dashed border-white/10 px-6 py-12 text-center">
					<p className="text-sm text-white">No services yet</p>
					<p className="mt-1 text-sm text-neutral-400">Add your first service and we will alert you when it goes down.</p>
				</div>
			) : (
				<ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{services.map((service) => {
						const badge = service.is_paused ? "PAUSED" : service.status
						return (
							<li key={service.id} data-card className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/2 transition-colors hover:border-white/20">
								<div className="flex-1 space-y-2 px-5 py-5">
									<div className="flex items-center justify-between gap-3">
										<p className="truncate text-sm font-medium text-white">{service.name}</p>
										<span className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${status_styles[badge]}`}>
											<span className={`size-1.5 rounded-full ${status_dots[badge]}`} />
											{badge}
										</span>
									</div>
									<a href={service.url} target="_blank" rel="noopener noreferrer" className="inline-block max-w-full truncate align-top text-sm text-neutral-400 transition-colors hover:text-white hover:underline">
										{service.url}
									</a>
								</div>
								<div className="flex items-center justify-between gap-3 border-t border-white/10 bg-white/2 px-5 py-3">
									<div className="flex min-w-0 items-center gap-3 text-xs text-neutral-500">
										<span className="flex shrink-0 items-center gap-1">
											<IconClock size={14} stroke={1.5} />
											Every {service.interval_minutes} min
										</span>
										<span className="truncate">{timeAgo(service.last_checked_at)}</span>
									</div>
									<button onClick={() => openEdit(service)} aria-label={`Edit ${service.name}`} className="shrink-0 cursor-pointer rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white">
										<IconPencil size={16} stroke={1.5} />
									</button>
								</div>
							</li>
						)
					})}
				</ul>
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
		</div>
	)
}

export default Services