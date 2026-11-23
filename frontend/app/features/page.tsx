import { Suspense } from "react"
import { IconActivity, IconAt, IconBrandGithub, IconBrandGoogle, IconClock, IconGauge, IconLink, IconLock, IconMail, IconPlayerPause, IconRefresh, IconShieldCheck, IconX } from "@tabler/icons-react"
import Animate from "@/components/Animate"
import CallToActionSection from "@/components/CallToActionSection"
import DashboardDemo from "@/components/DashboardDemo"
import Computer from "@/components/Computer"

export const metadata = {
	title: "Features",
	description: "Monitor any URL, set your own check interval, watch status and response times update in real time, and get email alerts the moment a service goes down.",
	alternates: { canonical: "/features" },
	openGraph: {
		title: "Features | Supalert",
		description: "Monitor any URL, set your own check interval, watch status and response times update in real time, and get email alerts the moment a service goes down.",
		url: "/features",
	},
}

const features = [
	{ icon: IconLink, title: "Monitor any URL", text: "Websites, APIs, health endpoints. If it has a public http or https address, Supalert can watch it." },
	{ icon: IconClock, title: "Your own interval", text: "Checks run every 5 minutes by default. Pick anything from 1 to 1440 minutes for each service." },
	{ icon: IconRefresh, title: "Real-time dashboard", text: "Status, last-checked time and response times update on your dashboard the moment each check finishes. No refreshing, no waiting." },
	{ icon: IconGauge, title: "Average response time", text: "Every service shows its average response time, so you notice a service slowing down before it fails." },
	{ icon: IconMail, title: "Email alerts", text: "When a service goes down, you get an email right away, not when a customer complains." },
	{ icon: IconPlayerPause, title: "Pause and resume", text: "Doing maintenance? Pause a service so it stops checking and stops alerting, then resume it any time." },
]

const states = [
	{ name: "Checking", dot: "bg-neutral-400", text_color: "text-neutral-400", text: "You just added it. The first check is on its way." },
	{ name: "Operational", dot: "bg-green-500", text_color: "text-green-500", text: "The service responded normally on the last check." },
	{ name: "Down", dot: "bg-red-500", text_color: "text-red-500", text: "The service did not respond. You have already been emailed." },
	{ name: "Paused", dot: "bg-yellow-500", text_color: "text-yellow-500", text: "Checks and alerts are stopped until you resume it." },
]

const setup = [
	{ label: "Name", value: "Production API" },
	{ label: "URL", value: "https://api.example.com/health" },
	{ label: "Check every (minutes)", value: "5" },
]

const account = [
	{ icon: IconBrandGoogle, title: "Sign in with Google or GitHub", text: "No passwords to create, remember or leak. Pick a provider and you're in." },
	{ icon: IconShieldCheck, title: "No duplicate services", text: "Each URL can only be added once per account, so you never get double alerts for the same service." },
	{ icon: IconLock, title: "Public addresses only", text: "URLs that point to localhost or an internal network are rejected, so Supalert only checks the public internet." },
]

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-5xl flex-1 px-4">
			<section className="grid items-center gap-8 py-16 md:grid-cols-2 md:gap-10 md:py-32">
				<div className="text-center md:text-left">
					<p className="text-sm text-brand-light">Features</p>
					<h1 data-hero className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
						Everything you need
						<br />
						<span className="text-brand-light">to know when it breaks.</span>
					</h1>
					<p data-hero className="mx-auto mt-6 max-w-xl text-lg text-neutral-400 md:mx-0">
						Supalert does one thing and does it well: it watches your services and tells you the moment one stops responding.
					</p>
				</div>
				<div data-hero className="mx-auto w-full max-w-sm md:max-w-none">
					<Computer />
				</div>
			</section>
			<section data-reveal className="pb-24">
				<DashboardDemo />
			</section>
			<section>
				<div className="grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-3">
					{features.map((f, i) => (
						<div data-reveal key={f.title} className={`group border-t border-white/10 p-6 transition-colors hover:bg-white/2 first:border-t-0 md:border-t-0 ${i % 3 !== 0 ? "md:border-l" : ""} ${i >= 3 ? "md:border-t" : ""} border-white/10`}>
							<f.icon size={22} stroke={1.5} className="text-brand-light transition-transform duration-300 group-hover:-translate-y-0.5" />
							<h3 className="mt-5 font-medium">{f.title}</h3>
							<p className="mt-2 text-sm text-neutral-400">{f.text}</p>
						</div>
					))}
				</div>
			</section>
			<section className="py-24">
				<h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">Always know where things stand.</h2>
				<p data-reveal className="mt-2 text-neutral-400">Every service is in exactly one of four states, and you can filter your dashboard by any of them.</p>
				<div className="mt-10 grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-4 md:divide-x md:divide-white/10">
					{states.map((s) => (
						<div data-reveal key={s.name} className="border-t border-white/10 p-6 first:border-t-0 md:border-t-0">
							<div className="flex items-center gap-3">
								<span data-pulse className={`size-2 rounded-full ${s.dot}`} />
								<h3 className={`text-sm font-medium ${s.text_color}`}>{s.name}</h3>
							</div>
							<p className="mt-3 text-sm text-neutral-400">{s.text}</p>
						</div>
					))}
				</div>
			</section>
			<section className="grid items-center gap-10 border-t border-white/10 py-24 md:grid-cols-2">
				<div data-reveal>
					<IconActivity size={22} stroke={1.5} className="text-brand-light" />
					<h2 className="mt-5 text-2xl font-semibold tracking-tight md:text-3xl">Set up in under a minute.</h2>
					<p className="mt-3 max-w-md text-neutral-400">
						Give it a name, paste the URL and choose how often to check. Leave the interval empty and we'll check every 5 minutes.
					</p>
				</div>
				<div data-reveal className="overflow-hidden rounded-lg border border-white/10 bg-background">
					<div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
						<p className="text-sm font-medium text-white">Add a service</p>
						<IconX size={18} stroke={1.5} className="text-neutral-400" />
					</div>
					<div className="space-y-4 px-6 py-6">
						{setup.map((row) => (
							<div key={row.label}>
								<p className="mb-2 text-sm text-neutral-400">{row.label}</p>
								<div className="truncate rounded-md border border-white/10 px-3 py-2 text-sm text-neutral-200">{row.value}</div>
							</div>
						))}
					</div>
					<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
						<span className="rounded-md border border-white/10 px-4 py-2 text-sm text-white">Cancel</span>
						<span className="rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black">Add service</span>
					</div>
				</div>
			</section>
			<section className="grid items-center gap-10 border-t border-white/10 py-24 md:grid-cols-2">
				<div data-reveal className="overflow-hidden rounded-lg border border-white/10 bg-white/2 md:order-first">
					<div className="border-b border-white/10 px-6 py-4">
						<p className="text-sm font-medium text-white">Alert email</p>
					</div>
					<div className="space-y-4 px-6 py-6">
						<div className="text-sm">
							<p className="text-white">Change your alerting email</p>
							<p className="mt-1 text-neutral-400">This is where we send you an email when one of your services goes down.</p>
						</div>
						<div className="truncate rounded-md border border-white/10 px-3 py-2 text-sm text-neutral-200">oncall@example.com</div>
					</div>
					<div className="flex justify-end border-t border-white/10 bg-white/2 px-6 py-3">
						<span className="rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black">Save new email</span>
					</div>
				</div>
				<div data-reveal className="md:order-last">
					<IconAt size={22} stroke={1.5} className="text-brand-light" />
					<h2 className="mt-5 text-2xl font-semibold tracking-tight md:text-3xl">Alerts where you want them.</h2>
					<p className="mt-3 max-w-md text-neutral-400">
						By default, alerts go to the address you signed in with. Point them to a team inbox or an on-call mailbox from Settings, without changing your login email.
					</p>
				</div>
			</section>
			<section className="border-t border-white/10 py-24">
				<h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">Simple and safe by default.</h2>
				<p data-reveal className="mt-2 text-neutral-400">Your account, your data, your call.</p>
				<div className="mt-10 grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-3 md:divide-x md:divide-white/10">
					{account.map((a) => (
						<div data-reveal key={a.title} className="border-t border-white/10 p-6 first:border-t-0 md:border-t-0">
							<a.icon size={22} stroke={1.5} className="text-brand-light" />
							<h3 className="mt-5 font-medium">{a.title}</h3>
							<p className="mt-2 text-sm text-neutral-400">{a.text}</p>
						</div>
					))}
				</div>
				<div data-reveal className="mt-4 flex items-center justify-center gap-2 text-sm text-neutral-500">
					<IconBrandGoogle size={16} stroke={1.5} />
					<span>Google</span>
					<span className="text-neutral-700">·</span>
					<IconBrandGithub size={16} stroke={1.5} />
					<span>GitHub</span>
				</div>
			</section>
			<Suspense fallback={<div className="h-72 border-t border-white/10" />}>
				<CallToActionSection />
			</Suspense>
		</Animate>
	)
}