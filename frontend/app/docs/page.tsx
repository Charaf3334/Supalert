import Link from "next/link"
import Animate from "@/components/Animate"
import TocProgress from "@/components/TocProgress"
import { FiInfo } from "react-icons/fi"

export const metadata = {
	title: "Supalert | Documentation",
	description: "How to add monitors, understand statuses, set up alerts and manage your Supalert account.",
}

const toc = [
	{ id: "getting-started", label: "Getting started" },
	{ id: "monitors", label: "Monitors" },
	{ id: "statuses", label: "Statuses" },
	{ id: "alerts", label: "Alerts" },
	{ id: "pausing", label: "Pausing a monitor" },
	{ id: "account", label: "Your account" },
	{ id: "profile-picture", label: "Profile picture" },
	{ id: "deleting", label: "Deleting your account" },
	{ id: "support", label: "Need help?" },
]

const fields = [
	{ name: "Name", text: "A label for you, like “Production API”. It only appears in your dashboard and alerts." },
	{ name: "URL", text: "The address Supalert will request. Include the protocol, for example https://api.example.com/health." },
	{ name: "Check interval", text: "How often to check, in minutes. The default is 5." },
	{ name: "Alert email", text: "Where alerts are sent. Defaults to your login email." },
]

const statuses = [
	{ name: "Pending", dot: "bg-neutral-500", text: "The monitor was just created and has not been checked yet." },
	{ name: "Up", dot: "bg-brand-light", text: "The last check got a normal response." },
	{ name: "Down", dot: "bg-red-500", text: "The last check failed or got no response. An alert email is sent." },
]

function Section({ id, title, children }: { id: string, title: string, children: React.ReactNode }) {
	return (
		<section data-reveal id={id} className="scroll-mt-24 border-t border-white/10 py-10 first:border-t-0 first:pt-0">
			<h2 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
			<div className="mt-4 space-y-4 text-neutral-400 [&_strong]:font-medium [&_strong]:text-neutral-200">
				{children}
			</div>
		</section>
	)
}

function Code({ children }: { children: React.ReactNode }) {
	return <code className="rounded bg-white/5 px-1.5 py-0.5 text-sm text-neutral-200">{children}</code>
}

function Callout({ children }: { children: React.ReactNode }) {
	return <div className="rounded-lg border border-white/10 bg-white/2 px-4 py-3 text-sm">{children}</div>
}

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-5xl flex-1 px-4">
			<header className="py-16 md:py-24">
				<p data-hero className="text-sm text-brand-light">Documentation</p>
				<h1 data-hero className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">Learn how Supalert works.</h1>
				<p data-hero className="mt-4 max-w-xl text-lg text-neutral-400">
					Everything you need to add a monitor, understand what it tells you, and manage your account.
				</p>
			</header>
			<div className="grid gap-12 pb-24 md:grid-cols-[200px_1fr]">
				<aside data-hero className="hidden md:block">
					<nav className="sticky top-24">
						<p className="text-xs text-neutral-500">On this page</p>
						<TocProgress items={toc} target="#docs-content" />
					</nav>
				</aside>
				<div id="docs-content" className="min-w-0">
					<Section id="getting-started" title="Getting started">
						<p>Supalert watches a URL for you and emails you when it stops responding. Getting set up takes three steps:</p>
						<ol className="list-decimal space-y-2 pl-5 marker:text-neutral-600">
							<li><strong>Sign in</strong> with Google or GitHub. There is no password to create.</li>
							<li><strong>Add a monitor</strong> from your <Link href="/dashboard" className="text-brand-light hover:underline">dashboard</Link> with a name and a URL.</li>
							<li><strong>Wait for the first check.</strong> The monitor starts as Pending and changes to Up or Down once it has been checked.</li>
						</ol>
					</Section>
					<Section id="monitors" title="Monitors">
						<p>A monitor is one URL that Supalert checks on a schedule. Each monitor has these settings:</p>
						<div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
							{fields.map((f) => (
								<div key={f.name} className="grid gap-1 px-5 py-4 text-sm md:grid-cols-[140px_1fr] md:gap-4">
									<span className="font-medium text-neutral-200">{f.name}</span>
									<span>{f.text}</span>
								</div>
							))}
						</div>
						<Callout>
							Each URL can only be added <strong>once per account</strong>. Trying to add the same URL again is rejected, so you never get duplicate alerts for one service.
						</Callout>
						<p>The date of the last check and the time of the next one are tracked for every monitor, so checks run on schedule.</p>
					</Section>
					<Section id="statuses" title="Statuses">
						<p>A monitor is always in exactly one of three states:</p>
						<div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
							{statuses.map((s) => (
								<div key={s.name} className="flex items-start gap-3 px-5 py-4 text-sm">
									<span className={`mt-1.5 size-2 shrink-0 rounded-full ${s.dot}`} />
									<div>
										<p className="font-medium text-neutral-200">{s.name}</p>
										<p className="mt-1">{s.text}</p>
									</div>
								</div>
							))}
						</div>
					</Section>
					<Section id="alerts" title="Alerts">
						<p>When a service stops responding, Supalert sends an email to the monitor owner’s <strong>alert email</strong>.</p>
						<p>
							By default, the alert email is the address you signed in with. You can change it to something else, such as a team inbox or an on-call mailbox, without changing your login email.
						</p>
						<Callout>
							If alerts don’t show up, check your spam folder first and mark Supalert as a trusted sender.
						</Callout>
					</Section>
					<Section id="pausing" title="Pausing a monitor">
						<p>
							Pausing a monitor stops its checks, so it also stops sending alerts. Use it for planned maintenance or for services you are retiring.
						</p>
						<p>Resume it any time and checks start again. Pausing never deletes the monitor or its settings.</p>
					</Section>
					<Section id="account" title="Your account">
						<p>
							You sign in with <strong>Google</strong> or <strong>GitHub</strong>. Supalert only accepts accounts whose email is verified by the provider, and your name and email are copied from it when you first sign up.
						</p>
						<p>Signing in again with the same email takes you back to the same account.</p>
					</Section>
					<Section id="profile-picture" title="Profile picture">
						<p>
							When you first sign up, your provider’s picture is copied to Supalert’s own storage, so it keeps working even if you change it with Google or GitHub later.
						</p>
						<p>You can upload your own picture or remove it. Uploads must follow these rules:</p>
						<ul className="list-disc space-y-1 pl-5 marker:text-neutral-600">
							<li>Formats: <Code>PNG</Code>, <Code>JPEG</Code> or <Code>WebP</Code></li>
							<li>Maximum size: <Code>5 MB</Code></li>
							<li>Pictures are cropped to a centered square and resized to 512 × 512</li>
						</ul>
					</Section>
					<Section id="deleting" title="Deleting your account">
						<p>You can delete your account at any time. This is permanent and removes:</p>
						<ul className="list-disc space-y-1 pl-5 marker:text-neutral-600">
							<li>Your profile and sign-in</li>
							<li>All of your monitors</li>
							<li>Your uploaded profile picture</li>
						</ul>
						<Callout>
							<strong className="mr-1 font-bold">
								<FiInfo className="inline-block" aria-hidden="true" />
							</strong>{" "}
							Deleting an account cannot be undone.
						</Callout>
					</Section>
					<Section id="support" title="Need help?">
						<p>
							Use the contact form at the bottom of any page and we’ll reply by email. If you’re signed in, we already know your address, so you only need to write the message.
						</p>
					</Section>
				</div>
			</div>
		</Animate>
	)
}