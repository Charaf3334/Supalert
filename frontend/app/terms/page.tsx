import Animate from "@/components/Animate"

export const metadata = {
	title: "Terms of Service",
	description: "The terms for using Supalert, including acceptable use, how monitoring and alerts work, and what happens when you delete your account.",
	alternates: { canonical: "/terms" },
	openGraph: {
		title: "Terms of Service | Supalert",
		description: "The terms for using Supalert, including acceptable use, how monitoring and alerts work, and what happens when you delete your account.",
		url: "/terms",
	},
}

const sections = [
	{
		title: "The service",
		text: "Supalert checks the websites and APIs you add and emails you when they stop responding. By using Supalert, you agree to these terms.",
	},
	{
		title: "Your account",
		text: "You sign in with an OAuth provider. You are responsible for your account and for the services you add to it.",
	},
	{
		title: "Acceptable use",
		text: "Only add services you own or have permission to monitor. Don’t use Supalert to overload, attack or abuse any service, or to break the law.",
	},
	{
		title: "Alerts and availability",
		text: "We do our best to check your services and send alerts on time, but we can’t guarantee that Supalert will always be available or that every alert will arrive. Don’t rely on it as your only way of knowing about downtime.",
	},
	{
		title: "Ending your account",
		text: "You can delete your account at any time. We may suspend accounts that break these terms.",
	},
	{
		title: "No warranty",
		text: "Supalert is provided “as is”, without warranties of any kind. To the extent allowed by law, we are not liable for losses caused by downtime that went undetected or by a missed or delayed alert.",
	},
	{
		title: "Changes",
		text: "We may update these terms from time to time. If you keep using Supalert after a change, you accept the new terms.",
	},
	{
		title: "Contact",
		text: `Questions about these terms? Email contact@${process.env.NEXT_PUBLIC_DOMAIN_NAME}.`,
	},
]

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
			<h1 data-hero className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
			<p data-hero className="mt-2 text-sm text-neutral-500">Last updated: November 15, 2026</p>
			<div className="mt-10 space-y-8">
				{sections.map((s) => (
					<section data-reveal key={s.title}>
						<h2 className="font-medium">{s.title}</h2>
						<p className="mt-2 text-neutral-400">{s.text}</p>
					</section>
				))}
			</div>
		</Animate>
	)
}