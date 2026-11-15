import { Suspense } from "react"
import { IconActivity, IconAt, IconBrandGithub, IconBrandGoogle, IconClock, IconLink, IconMail, IconPlayerPause, IconRefresh, IconShieldCheck, IconTrash } from "@tabler/icons-react"
import Animate from "@/components/Animate"
import CallToActionSection from "@/components/CallToActionSection"

export const metadata = {
	title: "Supalert | Features",
	description: "Uptime monitoring with email alerts. Add a URL, pick an interval, and know the moment it goes down.",
}

const features = [
	{ icon: IconLink, title: "Monitor any URL", text: "Websites, APIs, health endpoints. If it has an address, Supalert can watch it." },
	{ icon: IconClock, title: "Your own interval", text: "Checks run every 5 minutes by default. Set a different interval for each monitor." },
	{ icon: IconMail, title: "Email alerts", text: "When a service stops responding, you get an email right away, not when a customer complains." },
	{ icon: IconAt, title: "Alerts where you want them", text: "Send alerts to a different address than your login email, like a team inbox or on-call mailbox." },
	{ icon: IconPlayerPause, title: "Pause and resume", text: "Doing maintenance? Pause a monitor so it stops checking and stops alerting, then resume it any time." },
	{ icon: IconRefresh, title: "Always on schedule", text: "Every monitor knows when its next check is due, so checks run on time without piling up." },
]

const states = [
	{ name: "Pending", dot: "bg-neutral-500", text: "You just added it. The first check is on its way." },
	{ name: "Up", dot: "bg-brand-light", text: "The service responded normally on the last check." },
	{ name: "Down", dot: "bg-red-500", text: "The service did not respond. You have already been emailed." },
]

const setup = [
	{ label: "Name", value: "Production API" },
	{ label: "URL", value: "https://api.example.com/health" },
	{ label: "Check every", value: "5 minutes" },
	{ label: "Send alerts to", value: "oncall@example.com" },
]

const account = [
	{ icon: IconBrandGoogle, title: "Sign in with Google or GitHub", text: "No passwords to create, remember or leak. Pick a provider and you're in." },
	{ icon: IconShieldCheck, title: "No duplicate monitors", text: "Each URL can only be added once per account, so you never get double alerts for the same service." },
	{ icon: IconTrash, title: "Delete everything, any time", text: "Delete your account and all your monitors and your profile picture are removed with it." },
]

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-5xl flex-1 px-4">
			<section className="py-24 text-center md:py-32">
				<p className="text-sm text-brand-light">Features</p>
				<h1 data-hero className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
					Everything you need
					<br />
					<span className="text-brand-light">to know when it breaks.</span>
				</h1>
				<p data-hero className="mx-auto mt-6 max-w-xl text-lg text-neutral-400">
					Supalert does one thing and does it well: it watches your services and tells you the moment one stops responding.
				</p>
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
				<p data-reveal className="mt-2 text-neutral-400">Every monitor is in exactly one of three states.</p>
				<div className="mt-10 grid overflow-hidden rounded-xl border border-white/10 md:grid-cols-3 md:divide-x md:divide-white/10">
					{states.map((s) => (
						<div data-reveal key={s.name} className="border-t border-white/10 p-6 first:border-t-0 md:border-t-0">
							<div className="flex items-center gap-3">
								<span data-pulse className={`size-2 rounded-full ${s.dot}`} />
								<h3 className="font-medium">{s.name}</h3>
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
						Give it a name, paste the URL, choose how often to check and where the alerts should go. That's the whole setup.
					</p>
				</div>
				<div data-reveal className="rounded-xl border border-white/10">
					<p className="border-b border-white/10 px-5 py-3 text-xs text-neutral-500">New monitor</p>
					<div className="divide-y divide-white/10">
						{setup.map((row) => (
							<div key={row.label} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
								<span className="text-neutral-500">{row.label}</span>
								<span className="truncate text-neutral-200">{row.value}</span>
							</div>
						))}
						<div className="flex items-center justify-between px-5 py-3.5 text-sm">
							<span className="text-neutral-500">Active</span>
							<span className="flex h-5 w-9 items-center justify-end rounded-full bg-brand px-0.5">
								<span className="size-4 rounded-full bg-white" />
							</span>
						</div>
					</div>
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