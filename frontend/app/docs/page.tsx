import Link from "next/link"
import Animate from "@/components/Animate"
import TocProgress from "@/components/TocProgress"
import { FiInfo } from "react-icons/fi"

export const metadata = {
	title: "Documentation",
	description: "How to add services, follow their status in real time, set up alert emails and manage your Supalert account.",
	alternates: { canonical: "/docs" },
	openGraph: {
		title: "Documentation | Supalert",
		description: "How to add services, follow their status in real time, set up alert emails and manage your Supalert account.",
		url: "/docs",
	},
}

const toc = [
	{ id: "getting-started", label: "Getting started" },
	{ id: "services", label: "Services" },
	{ id: "dashboard", label: "Your dashboard" },
	{ id: "statuses", label: "Statuses" },
	{ id: "alerts", label: "Alerts" },
	{ id: "pausing", label: "Pausing a service" },
	{ id: "account", label: "Your account" },
	{ id: "profile-picture", label: "Profile picture" },
	{ id: "deleting", label: "Deleting your account" },
	{ id: "support", label: "Need help?" },
]

const fields = [
	{ name: "Name", text: "A label for you, like “Production API”. Up to 60 characters." },
	{ name: "URL", text: "The address Supalert will request. Include the protocol, for example https://api.example.com/health." },
	{ name: "Check every (minutes)", text: "How often to check, from 1 to 1440 minutes. Leave it empty to use the default of 5." },
	{ name: "Active", text: "Shown when you edit a service. Turn it off to pause the service." },
]

const statuses = [
	{ name: "Checking", dot: "bg-neutral-400", color: "text-neutral-400", text: "The service was just added and has not been checked yet." },
	{ name: "Operational", dot: "bg-green-500", color: "text-green-500", text: "The last check got a normal response." },
	{ name: "Down", dot: "bg-red-500", color: "text-red-500", text: "The last check failed or got no response. An alert email is sent." },
	{ name: "Paused", dot: "bg-yellow-500", color: "text-yellow-500", text: "The service is not being checked and will not send alerts until you resume it." },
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
					Everything you need to add a service, understand what it tells you, and manage your account.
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
						<p>Supalert watches a URL for you and emails you when it goes down. Getting set up takes three steps:</p>
						<ol className="list-decimal space-y-2 pl-5 marker:text-neutral-600">
							<li><strong>Sign in</strong> with Google or GitHub. There is no password to create.</li>
							<li><strong>Add a service</strong> from your <Link href="/dashboard" className="text-brand-light hover:underline">dashboard</Link> with a name and a URL.</li>
							<li><strong>Wait for the first check.</strong> The service starts as Checking and changes to Operational or Down once it has been checked.</li>
						</ol>
					</Section>
					<Section id="services" title="Services">
						<p>A service is one URL that Supalert checks on a schedule. Click <strong>Add service</strong> on your dashboard and fill in these fields:</p>
						<div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
							{fields.map((f) => (
								<div key={f.name} className="grid gap-1 px-5 py-4 text-sm md:grid-cols-[180px_1fr] md:gap-4">
									<span className="font-medium text-neutral-200">{f.name}</span>
									<span>{f.text}</span>
								</div>
							))}
						</div>
						<Callout>
							Each URL can only be added <strong>once per account</strong>, so you never get duplicate alerts for one service.
						</Callout>
						<Callout>
							Only public <Code>http</Code> and <Code>https</Code> addresses are accepted. URLs that point to <Code>localhost</Code> or a private network are rejected.
						</Callout>
						<p>To change a service later, click the pencil icon on its card. To stop monitoring it for good, click the trash icon and confirm.</p>
					</Section>
					<Section id="dashboard" title="Your dashboard">
						<p>Your dashboard is <strong>real time</strong>. Each service is a card that shows:</p>
						<ul className="list-disc space-y-1 pl-5 marker:text-neutral-600">
							<li>Its name, URL and current status</li>
							<li>Its average response time</li>
							<li>How often it is checked and when it was last checked</li>
						</ul>
						<p>Cards update the moment each check finishes, so you never need to refresh the page. A service that goes down turns red as soon as the check fails.</p>
						<p>
							Use the filters above the cards to show <strong>All</strong> services or only the ones that are Checking, Operational, Down or Paused. If you have many services, they are split into pages.
						</p>
						<p>
							The average response time is how long the service takes to start responding, averaged over its most recent checks. Checks that time out are not counted.
						</p>
					</Section>
					<Section id="statuses" title="Statuses">
						<p>A service is always in exactly one of four states:</p>
						<div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
							{statuses.map((s) => (
								<div key={s.name} className="flex items-start gap-3 px-5 py-4 text-sm">
									<span className={`mt-1.5 size-2 shrink-0 rounded-full ${s.dot}`} />
									<div>
										<p className={`font-medium ${s.color}`}>{s.name}</p>
										<p className="mt-1">{s.text}</p>
									</div>
								</div>
							))}
						</div>
					</Section>
					<Section id="alerts" title="Alerts">
						<p>
							Supalert sends an email to your <strong>alert email</strong> when a service goes down, and another one when it is back up, including how long it was down. You never get one email per failed check, only when the status changes.
						</p>
						<p>
							By default, the alert email is the address you signed in with. To change it, open <strong>Settings</strong>, edit <strong>Alert email</strong> and click <strong>Save new email</strong>. You can use a team inbox or an on-call mailbox without changing your login email.
						</p>
						<Callout>
							If alerts don’t show up, check your spam folder first and mark Supalert as a trusted sender.
						</Callout>
					</Section>
					<Section id="pausing" title="Pausing a service">
						<p>
							Pausing a service stops its checks, so it also stops sending alerts. Use it for planned maintenance or for services you are retiring.
						</p>
						<p>
							To pause, click the pencil icon on the service, turn <strong>Active</strong> off and save. Turn it back on to resume. Pausing never deletes the service or its settings.
						</p>
					</Section>
					<Section id="account" title="Your account">
						<p>
							You sign in with <strong>Google</strong> or <strong>GitHub</strong>. Supalert only accepts accounts whose email is verified by the provider, and your name and email are copied from it when you first sign up.
						</p>
						<p>Signing in again with the same email takes you back to the same account.</p>
						<p>Your profile picture, alert email and account deletion are all in <strong>Settings</strong>.</p>
					</Section>
					<Section id="profile-picture" title="Profile picture">
						<p>
							When you first sign up, your provider’s picture is copied to Supalert’s own storage, so it keeps working even if you change it with Google or GitHub later.
						</p>
						<p>To use your own picture:</p>
						<ol className="list-decimal space-y-2 pl-5 marker:text-neutral-600">
							<li>Open <strong>Settings</strong> and click your picture.</li>
							<li>Choose an image. It must be an image file under <Code>5 MB</Code>.</li>
							<li>Drag to move it and use the slider to zoom, then click <strong>Apply</strong>.</li>
							<li>Click <strong>Save new picture</strong>.</li>
						</ol>
						<p>The picture is saved as a square of 512 × 512 pixels, shown round.</p>
					</Section>
					<Section id="deleting" title="Deleting your account">
						<p>You can delete your account at any time from the <strong>Danger zone</strong> in Settings. You will be asked to type your email to confirm. This is permanent and removes:</p>
						<ul className="list-disc space-y-1 pl-5 marker:text-neutral-600">
							<li>Your profile and sign-in</li>
							<li>All of your services</li>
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