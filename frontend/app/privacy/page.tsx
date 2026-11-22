import Animate from "@/components/Animate"

export const metadata = {
	title: "Privacy Policy",
	description: "What data Supalert collects, how it is used to monitor your services and send alerts, and how you can delete it.",
	alternates: { canonical: "/privacy" },
	openGraph: {
		title: "Privacy Policy | Supalert",
		description: "What data Supalert collects, how it is used to monitor your services and send alerts, and how you can delete it.",
		url: "/privacy",
	},
}

const sections = [
	{
		title: "What we collect",
		text: "When you sign in with OAuth, we receive your first name, last name, email address and profile picture from your provider. We never see or store your password.",
	},
	{
		title: "What you add",
		text: "We store the URLs of the services you choose to monitor, along with the results of our checks (whether the service responded and how long it took). If you write to us through the contact form, we also receive your email address and your message.",
	},
	{
		title: "How we use it",
		text: "We use this information to create your account, check your services, send alert emails to your address and show your dashboard. We don’t use it for anything else.",
	},
	{
		title: "We don’t sell your data",
		text: "We do not sell your data or use it for advertising. We only share it with the providers needed to run Supalert, such as hosting and email delivery.",
	},
	{
		title: "Cookies",
		text: "We only use the cookies needed to keep you signed in. We don’t use advertising or tracking cookies.",
	},
	{
		title: "Deleting your data",
		text: "You can delete your account at any time. When you do, we wipe everything related to it: your profile information, the services you monitor and their check history.",
	},
	{
		title: "Changes",
		text: "If we change this policy, we will update the date at the top of this page.",
	},
	{
		title: "Contact",
		text: `Questions about your data? Email contact@${process.env.NEXT_PUBLIC_DOMAIN_NAME}.`,
	},
]

export default function page() {
	return (
		<Animate className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
			<h1 data-hero className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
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