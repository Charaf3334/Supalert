import Link from "next/link"
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react"
import Animate from "@/components/Animate"

export const metadata = {
	title: "Get started",
	description: "Sign up for Supalert with Google or GitHub and start monitoring your websites in under a minute.",
	alternates: { canonical: "/register" },
}

export default function page() {
	return (
		<Animate className="grid flex-1 md:grid-cols-2">
			<section className="flex flex-col justify-between px-4 py-10">
				<div />
				<div className="mx-auto w-full max-w-sm">
					<h1 data-hero className="text-3xl font-semibold tracking-tight">Get started</h1>
					<p data-hero className="mt-2 text-sm text-neutral-400">Sign in or create an account to start monitoring.</p>
					<div className="mt-8 space-y-3">
						<Link data-hero href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/github`} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/10 px-4 py-2.5 text-sm transition-colors hover:bg-white/5">
							<IconBrandGithub size={18} stroke={1.5} />
							Continue with GitHub
						</Link>
						<Link data-hero href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/google`} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/10 px-4 py-2.5 text-sm transition-colors hover:bg-white/5">
							<IconBrandGoogle size={18} stroke={1.5} />
							Continue with Google
						</Link>
					</div>
				</div>
				<p data-hero className="mx-auto max-w-xs text-center text-xs text-neutral-500">
					By continuing, you agree to Supalert’s{" "}
					<Link href="/terms" className="underline hover:text-white" target="_blank">
						Terms of Service
					</Link>{" "}
					and{" "}
					<Link href="/privacy" className="underline hover:text-white" target="_blank">
						Privacy Policy
					</Link>
					.
				</p>
			</section>
			<section className="hidden items-center border-l border-white/10 px-16 md:flex">
				<div className="max-w-md">
					<h2 data-hero className="text-3xl font-semibold tracking-tight">
						Know when your service goes down.
					</h2>
					<p data-hero className="mt-4 text-neutral-400">
						Add a URL, and Supalert keeps checking it. The moment it stops responding, you get an email.
					</p>
				</div>
			</section>
		</Animate>
	)
}