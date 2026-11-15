import Link from "next/link"
import Logo from "@/components/Logo"
import { getUser } from "@/lib/auth"
import UserMenu from "@/components/UserMenu"
import { links } from "@/lib/links"

export default async function Navbar() {

	const user = await getUser()

	return (
		<header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur">
			<nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
				<div className="flex items-center gap-8">
					<Link href="/" className="flex items-center gap-2">
						<Logo size={24} />
						<span className="font-semibold">Supalert</span>
					</Link>
					<ul className="hidden items-center gap-6 text-sm text-neutral-400 md:flex">
						{links.map((link) => (
							<li key={link.href}>
								<Link href={link.href} className="transition-colors hover:text-white">
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</div>
				<div className="flex items-center gap-2 text-sm">
					{user ? (
						<UserMenu user={user} />
					) : (
						<Link href="/register" className="rounded-md bg-brand px-3 py-1.5 font-medium text-white transition-colors hover:bg-brand/90">
							Get started
						</Link>
					)}
				</div>
			</nav>
		</header>
	)
}