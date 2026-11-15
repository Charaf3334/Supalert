import Link from "next/link"
import { IconActivity, IconLink, IconMail } from "@tabler/icons-react"
import CallToActionButton from "@/components/CallToActionButton"
import { Suspense } from "react"
import CallToActionSection from "@/components/CallToActionSection"
import Animate from "@/components/Animate"

const steps = [
	{ icon: IconLink, title: "Add a URL", text: "Paste the address of any website or API you want to watch." },
	{ icon: IconActivity, title: "We keep checking", text: "Supalert requests it regularly and records how long it takes to respond." },
	{ icon: IconMail, title: "Get an email", text: "If it fails or stops responding, you get an alert right away." },
]

const services = [
	{ name: "api.example.com", time: "128 ms", up: true },
	{ name: "app.example.com", time: "214 ms", up: true },
	{ name: "blog.example.com", time: "No response", up: false },
]

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-5xl flex-1 px-4">
			<section className="py-24 text-center md:py-32">
				<h1 data-hero className="text-4xl font-semibold tracking-tight md:text-6xl">
					Monitor your services.
					<br />
					<span className="text-brand-light">Know when they go down.</span>
				</h1>
				<p data-hero className="mx-auto mt-6 max-w-xl text-lg text-neutral-400">
					Add a URL and Supalert keeps checking it. The moment it stops responding, you get an email.
				</p>
				<div data-hero className="mt-8 flex items-center justify-center gap-3 text-sm">
					<Suspense fallback={<div className="h-9 w-32" />}>
						<CallToActionButton guest="Start monitoring" member="Go to dashboard" />
					</Suspense>
					<Link href="/docs" className="rounded-md border border-white/10 px-4 py-2 text-neutral-300 transition-colors hover:border-white/20 hover:text-white">
						Documentation
					</Link>
				</div>
			</section>
			<section data-reveal className="grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-2 md:divide-x md:divide-white/10">
				<div className="divide-y divide-white/10">
					<p className="px-5 py-3 text-xs text-neutral-500">Services</p>
					{services.map((s) => (
						<div data-row key={s.name} className="flex items-center justify-between px-5 py-4 text-sm">
							<div className="flex items-center gap-3">
								<span className={`size-2 rounded-full ${s.up ? "bg-brand-light" : "bg-red-500"}`} />
								<span>{s.name}</span>
							</div>
							<span data-ms={s.up ? parseInt(s.time) : undefined} className="tabular-nums text-neutral-400">{s.time}</span>
						</div>
					))}
				</div>
				<div className="border-t border-white/10 p-5 md:border-t-0">
					<p className="text-xs text-neutral-500">Response time</p>
					<svg viewBox="0 0 400 140" className="mt-4 w-full text-brand-light" fill="none">
						<line x1="0" y1="35" x2="400" y2="35" stroke="white" strokeOpacity="0.06" />
						<line x1="0" y1="70" x2="400" y2="70" stroke="white" strokeOpacity="0.06" />
						<line x1="0" y1="105" x2="400" y2="105" stroke="white" strokeOpacity="0.06" />
						<polyline
							data-draw
							pathLength={1}
							strokeDasharray={1}
							points="0,95 40,88 80,98 120,84 160,90 200,50 240,88 280,82 320,94 360,86 400,90"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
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
			</section>
			<section className="grid items-center gap-10 border-t border-white/10 py-24 md:grid-cols-2">
				<div data-reveal>
					<h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Hear about it first.</h2>
					<p className="mt-3 max-w-md text-neutral-400">
						When a service goes down, the alert lands in your inbox, so you can fix it before your users start asking.
					</p>
				</div>
				<div data-reveal className="rounded-xl border border-white/10 p-5">
					<p className="text-xs text-neutral-500">Supalert · alerts</p>
					<p className="mt-3 font-medium">blog.example.com is down</p>
					<p className="mt-2 text-sm text-neutral-400">
						The service did not respond to the last check. We’ll keep checking and let you know when it’s back.
					</p>
				</div>
			</section>
			<Suspense fallback={<div className="h-72 border-t border-white/10" />}>
				<CallToActionSection />
			</Suspense>
		</Animate>
	)
}