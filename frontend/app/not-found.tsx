import Link from "next/link"

export default function NotFound() {
	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
			<p className="text-8xl font-bold text-brand">404</p>
			<h1 className="text-3xl font-semibold">Page not found</h1>
			<p className="text-neutral-400">The page you are looking for doesn’t exist or has been moved.</p>
			<Link href="/" className="mt-2 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand/90">
				Back to home
			</Link>
		</main>
	)
}