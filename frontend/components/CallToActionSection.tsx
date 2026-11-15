import { getUser } from "@/lib/auth"
import CallToActionButton from "@/components/CallToActionButton"

export default async function CallToActionSection() {
	const user = await getUser()

	return (
		<section className="border-t border-white/10 py-24 text-center">
			<h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
				{user ? `Welcome back, ${user.firstname}.` : "Add your first service."}
			</h2>
			<div className="mt-6 flex justify-center">
				<CallToActionButton guest="Get started" member="Go to dashboard" arrow />
			</div>
		</section>
	)
}