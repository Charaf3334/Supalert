"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { IconLayoutDashboard, IconLogout, IconSettings } from "@tabler/icons-react"
import type { User } from "@/lib/auth"
import { links } from "@/lib/links"

const item = "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-white/5 hover:text-white"

export default function UserMenu({ user }: { user: User }) {
	const [open, setOpen] = useState(false)
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!open) 
            return
		const handlePointerDown = (e: PointerEvent) => {
			if (ref.current && !ref.current.contains(e.target as Node))
				setOpen(false)
		}
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape")
				setOpen(false)
		}
		document.addEventListener("pointerdown", handlePointerDown)
		document.addEventListener("keydown", handleKeyDown)
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown)
			document.removeEventListener("keydown", handleKeyDown)
		}
	}, [open])

	const handleLogout = async () => {
		try 
        {
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/logout`, {
				method: "POST",
				credentials: "include",
			})
			if (!res.ok)
				throw new Error()
			window.location.href = "/"
		} 
        catch 
        {
			toast.error("An error occurred while trying to logout, please try again later.")
		}
	}

	return (
		<div ref={ref} className="relative flex items-center">
			<button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} className="flex cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-80">
				{user.avatar_url ? (
					<img src={user.avatar_url} alt={user.firstname} referrerPolicy="no-referrer" className="block size-8 rounded-full object-cover" />
				) : (
					<span className="flex size-8 items-center justify-center rounded-full bg-brand text-sm font-medium text-white">
						{user.firstname[0].toUpperCase()}
					</span>
				)}
			</button>
			{open && (
				<div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-white/10 bg-background p-1 shadow-lg">
					<p className="truncate border-b border-white/10 px-3 py-2 text-sm text-neutral-400">
						{user.email}
					</p>
					<div className="border-b border-white/10 py-1 md:hidden">
						{links.map((link) => (
							<Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={item}>
								{link.label}
							</Link>
						))}
					</div>
					<Link href="/dashboard?tab=services" onClick={() => setOpen(false)} className={item}>
						<IconLayoutDashboard size={16} stroke={1.5} />
						Dashboard
					</Link>
					<Link href="/dashboard?tab=settings" onClick={() => setOpen(false)} className={item}>
						<IconSettings size={16} stroke={1.5} />
						Settings
					</Link>
					<button onClick={handleLogout} className={item}>
						<IconLogout size={16} stroke={1.5} />
						Sign out
					</button>
				</div>
			)}
		</div>
	)
}