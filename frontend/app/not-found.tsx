import Link from "next/link"
import Animate from "@/components/Animate"

export default function NotFound() {
	return (
		<Animate className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
			<p data-hero className="text-8xl font-bold text-brand">404</p>
			<h1 data-hero className="text-3xl font-semibold">Page not found</h1>
			<p data-hero className="text-neutral-400">The page you are looking for doesn’t exist or has been moved.</p>
			<Link data-hero href="/" className="mt-2 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand/90">
				Back to home
			</Link>
		</Animate>
	)
}