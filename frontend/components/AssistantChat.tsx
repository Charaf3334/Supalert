"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { IconArrowRight, IconArrowUp, IconMessageCircle, IconRobot, IconX } from "@tabler/icons-react"
import Input from "@/components/Input"

gsap.registerPlugin(useGSAP)

interface Message
{
	role: "user" | "assistant"
	content: string
}

const suggestions = ["How do I add my first monitor?", "Are my monitors up?", "How do email alerts work?"]

const positions = {
	right: "right-4 md:right-6 origin-bottom-right",
	left: "left-4 md:left-6 origin-bottom-left",
}

const AssistantChat = ({ side = "right" }: { side?: "left" | "right" }) => {
	const ref = useRef<HTMLDivElement>(null)
	const scrollRef = useRef<HTMLDivElement>(null)
	const closing = useRef<boolean>(false)
	const [open, setOpen] = useState<boolean>(false)
	const [messages, setMessages] = useState<Message[]>([])
	const [input, setInput] = useState<string>("")
	const [loading, setLoading] = useState<boolean>(false)

	useGSAP(() => {
		if (!open)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-panel]", { y: 16, scale: 0.97, opacity: 0, duration: 0.3, ease: "power3.out" })
			gsap.from("[data-suggestion]", { y: 8, opacity: 0, duration: 0.4, ease: "power3.out", stagger: 0.06, delay: 0.1 })
		})
	}, { scope: ref, dependencies: [open] })

	useGSAP(() => {
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-launcher-icon]", { rotate: open ? 90 : -90, scale: 0.6, opacity: 0, duration: 0.25, ease: "power2.out" })
		})
	}, { scope: ref, dependencies: [open] })

	useGSAP(() => {
		if (messages.length === 0)
			return
		const items = gsap.utils.selector(ref)("[data-message]")
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from(items[items.length - 1], { y: 10, opacity: 0, duration: 0.35, ease: "power3.out" })
		})
	}, { scope: ref, dependencies: [messages.length] })

	useGSAP(() => {
		if (!loading)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-typing]", { opacity: 0, duration: 0.3, ease: "power1.out" })
		})
	}, { scope: ref, dependencies: [loading] })

	useEffect(() => {
		scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
	}, [messages, loading, open])

	useEffect(() => {
		if (!open)
			return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape")
				closePanel()
		}
		window.addEventListener("keydown", onKeyDown)
		return () => window.removeEventListener("keydown", onKeyDown)
	}, [open])

	const closePanel = () => {
		if (closing.current)
			return
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		{
			setOpen(false)
			return
		}
		closing.current = true
		const q = gsap.utils.selector(ref)
		gsap.to(q("[data-panel]"), {
			y: 16,
			scale: 0.97,
			opacity: 0,
			duration: 0.2,
			ease: "power3.in",
			onComplete: () => {
				closing.current = false
				setOpen(false)
			},
		})
	}

	const togglePanel = () => {
		if (open)
			closePanel()
		else
			setOpen(true)
	}

	const send = async (text: string) => {
		const content = text.trim()
		if (!content || loading)
			return
		setMessages((prev) => [...prev, { role: "user", content }])
		setInput("")
		setLoading(true)
		let reply = "Sorry, something went wrong. Please try again."
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/contact/chatbot`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ message: content }),
			})
			const data = await res.json()
			if (data?.success)
				reply = data.message
		}
		catch
		{

		}
		finally
		{
			setMessages((prev) => [...prev, { role: "assistant", content: reply }])
			setLoading(false)
		}
	}

	const onSubmit = (e: React.SyntheticEvent) => {
		e.preventDefault()
		send(input)
	}

	const empty = messages.length === 0

	return (
		<div ref={ref}>
			{open && (
				<div data-panel role="dialog" aria-label="Supalert assistant" className={`fixed bottom-20 z-50 flex max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-white/10 bg-neutral-900 shadow-2xl shadow-black/50 sm:w-96 md:bottom-24 ${empty ? "" : "h-130"} ${positions[side]}`}>
					<div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/2 px-5 py-4">
						<div className="flex min-w-0 items-center gap-2.5">
							<IconRobot size={20} stroke={1.5} className="shrink-0 text-brand-light" />
							<p className="truncate text-sm font-medium text-white">Supalert Assistant</p>
						</div>
						<button onClick={closePanel} aria-label="Close" className="cursor-pointer text-neutral-500 transition-colors hover:text-white">
							<IconX size={16} stroke={1.5} />
						</button>
					</div>
					<div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
						{empty ? (
							<div>
								<h3 className="font-medium text-white">How can I help?</h3>
								<p className="mt-1 text-sm text-neutral-400">Ask about your monitors, alerts or how Supalert works.</p>
								<div className="mt-5 divide-y divide-white/10 overflow-hidden rounded-md border border-white/10">
									{suggestions.map((s) => (
										<button key={s} data-suggestion onClick={() => send(s)} className="group flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-neutral-300 transition-colors hover:bg-white/2 hover:text-white">
											{s}
											<IconArrowRight size={14} stroke={1.5} className="shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-light" />
										</button>
									))}
								</div>
							</div>
						) : (
							<div className="space-y-5">
								{messages.map((m, i) =>
									m.role === "user" ? (
										<div key={i} data-message className="flex justify-end">
											<p className="max-w-[85%] rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm whitespace-pre-wrap text-white">{m.content}</p>
										</div>
									) : (
										<div key={i} data-message className="flex gap-2.5">
											<IconRobot size={16} stroke={1.5} className="mt-0.5 shrink-0 text-brand-light" />
											<p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-300">{m.content}</p>
										</div>
									)
								)}
								{loading && (
									<div data-typing className="flex gap-2.5">
										<IconRobot size={16} stroke={1.5} className="mt-0.5 shrink-0 text-brand-light" />
										<span className="flex items-center gap-1 pt-1.5">
											{[0, 150, 300].map((d) => (
												<span key={d} className="size-1.5 animate-pulse rounded-full bg-neutral-500" style={{ animationDelay: `${d}ms` }} />
											))}
										</span>
									</div>
								)}
							</div>
						)}
					</div>
					<form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-white/10 bg-white/2 px-4 py-3">
						<div className="min-w-0 flex-1">
							<Input name="message" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question…" maxLength={1000} />
						</div>
						<button type="submit" disabled={!input.trim() || loading} aria-label="Send" className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-brand text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
							<IconArrowUp size={16} stroke={2} />
						</button>
					</form>
				</div>
			)}
			<button onClick={togglePanel} aria-label={open ? "Close assistant" : "Open assistant"} aria-expanded={open} className={`fixed bottom-4 z-50 flex size-12 cursor-pointer items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-black/40 transition-opacity hover:opacity-90 md:bottom-6 ${positions[side]}`}>
				<span key={open ? "close" : "open"} data-launcher-icon className="flex">
					{open ? <IconX size={20} stroke={1.5} /> : <IconMessageCircle size={22} stroke={1.5} />}
				</span>
			</button>
		</div>
	)
}

export default AssistantChat