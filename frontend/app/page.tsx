import Link from "next/link"
import { IconActivity, IconArrowRight, IconLink, IconMail, IconWorld } from "@tabler/icons-react"
import CallToActionButton from "@/components/CallToActionButton"
import { Suspense } from "react"
import CallToActionSection from "@/components/CallToActionSection"
import Animate from "@/components/Animate"
import Globe from "@/components/Globe"
import { IconClock } from "@tabler/icons-react"
import AssistantChat from "@/components/AssistantChat"
import { getUser } from "@/lib/auth"

export const metadata = {
	alternates: { canonical: "/" },
	openGraph: {
		title: "Supalert | Website uptime monitoring with email alerts",
		description: "Supalert watches your websites, APIs and health endpoints, shows their status in real time and emails you the moment one goes down. Add a URL, pick an interval, and know before your users do.",
		url: "/",
	},
}

const steps = [
	{ icon: IconLink, title: "Add a URL", text: "Paste the address of any website or API you want to watch." },
	{ icon: IconActivity, title: "We keep checking", text: "Supalert requests it regularly and records how long it takes to respond. Your dashboard updates in real time." },
	{ icon: IconMail, title: "Get an email", text: "If it fails or stops responding, you get an alert right away, and another one when it's back up." },
]

const status_text = {
	UP: "text-green-500",
	DOWN: "text-red-500",
	PAUSED: "text-yellow-500",
}

const status_labels = {
	UP: "Operational",
	DOWN: "Down",
	PAUSED: "Paused",
}

const services = [
	{ name: "Marketing site", url: "https://example.com", interval: 5, checked: "Checked just now", status: "UP", ms: 142 },
	{ name: "Public API", url: "https://api.example.com/health", interval: 1, checked: "Checked just now", status: "UP", ms: 87 },
	{ name: "Checkout", url: "https://shop.example.com", interval: 5, checked: "Checked 2 min ago", status: "DOWN", ms: 1240 },
] as const

const Assistant = async () => {
	const user = await getUser()
	return <AssistantChat side="right" loggedIn={!!user} />
}

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-5xl flex-1 px-4">
			<section className="grid items-center gap-8 py-16 md:grid-cols-2 md:gap-10 md:py-32">
				<div className="text-center md:text-left">
					<h1 data-hero className="text-4xl font-semibold tracking-tight md:text-6xl">
						Monitor your services.
						<br />
						<span className="text-brand-light">Know when they go down.</span>
					</h1>
					<p data-hero className="mx-auto mt-6 max-w-xl text-lg text-neutral-400 md:mx-0">
						Add a URL and Supalert keeps checking it. The moment it stops responding, you get an email.
					</p>
					<div data-hero className="mt-8 flex items-center justify-center gap-3 text-sm md:justify-start">
						<Suspense fallback={<div className="h-9 w-32" />}>
							<CallToActionButton guest="Start monitoring" member="Go to dashboard" />
						</Suspense>
						<Link href="/docs" className="rounded-md border border-white/10 px-4 py-2 text-neutral-300 transition-colors hover:border-white/20 hover:text-white">
							Documentation
						</Link>
					</div>
				</div>
				<div data-hero className="mx-auto w-full max-w-sm md:max-w-none">
					<Globe />
				</div>
			</section>
			<section data-reveal className="grid gap-4 md:grid-cols-3">
				{services.map((s) => (
					<div data-row key={s.name} className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/2 transition-colors hover:border-white/20">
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
								Avg response: <span data-ms={s.ms} className="tabular-nums text-neutral-300">{s.ms} ms</span>
							</p>
						</div>
						<div className="flex items-center gap-3 border-t border-white/10 bg-white/2 px-5 py-3 text-xs text-neutral-500">
							<span className="flex shrink-0 items-center gap-1">
								<IconClock size={14} stroke={1.5} />
								Every {s.interval} min
							</span>
							<span className="truncate">{s.checked}</span>
						</div>
					</div>
				))}
			</section>
			<section id="features" className="py-24">
				<h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">Set it up once.</h2>
				<p data-reveal className="mt-2 text-neutral-400">Three steps, and then you can forget about it.</p>
				<div className="mt-10 grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-3 md:divide-x md:divide-white/10">
					{steps.map((step) => (
						<div data-reveal key={step.title} className="border-t border-white/10 p-6 first:border-t-0 md:border-t-0">
							<step.icon size={22} stroke={1.5} className="text-brand-light" />
							<h3 className="mt-5 font-medium">{step.title}</h3>
							<p className="mt-2 text-sm text-neutral-400">{step.text}</p>
						</div>
					))}
				</div>
				<div data-reveal className="mt-6 flex justify-center">
					<Link href="/features" className="group inline-flex items-center gap-1.5 text-sm text-brand-light transition-opacity hover:opacity-80">
						Explore all features
						<IconArrowRight size={16} stroke={1.5} className="transition-transform duration-200 group-hover:translate-x-0.5" />
					</Link>
				</div>
			</section>
			<section className="grid items-center gap-10 border-t border-white/10 py-24 md:grid-cols-2">
				<div data-reveal>
					<h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Hear about it first.</h2>
					<p className="mt-3 max-w-md text-neutral-400">
						When a service goes down, the alert lands in your inbox, so you can fix it before your users start asking. When it recovers, you hear about that too.
					</p>
				</div>
				<div data-reveal className="overflow-hidden rounded-lg border border-white/10 bg-white/2">
					<div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3 text-xs text-neutral-500">
						<span>
							From <span className="text-neutral-300">Supalert</span>
						</span>
						<span className="shrink-0">Just now</span>
					</div>
					<div className="space-y-4 px-5 py-5">
						<p className="text-sm font-medium text-white">Checkout is down</p>
						<p className="text-sm text-neutral-400">
							The service did not respond to the last check. You may want to take a look before your users notice.
						</p>
						<dl className="divide-y divide-white/10 rounded-md border border-white/10 text-sm">
							<div className="flex items-center justify-between gap-4 px-4 py-2.5">
								<dt className="text-neutral-500">Service</dt>
								<dd className="truncate text-neutral-300">Checkout</dd>
							</div>
							<div className="flex items-center justify-between gap-4 px-4 py-2.5">
								<dt className="text-neutral-500">URL</dt>
								<dd className="truncate text-neutral-300">https://shop.example.com</dd>
							</div>
							<div className="flex items-center justify-between gap-4 px-4 py-2.5">
								<dt className="text-neutral-500">Status</dt>
								<dd className="text-xs font-medium text-red-500">Down</dd>
							</div>
						</dl>
					</div>
				</div>
			</section>
			<Suspense fallback={<div className="h-72 border-t border-white/10" />}>
				<CallToActionSection />
			</Suspense>
			<Suspense fallback={null}>
				<Assistant />
			</Suspense>
		</Animate>
	)
}