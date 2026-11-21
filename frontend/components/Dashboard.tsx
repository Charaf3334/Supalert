"use client"

import { Suspense, useEffect, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { IconActivity, IconSettings } from "@tabler/icons-react"
import type { User } from "@/lib/auth"
import Settings from "./Settings"
import Services from "./Services"
import ServicesSkeleton from "./ServicesSkeleton"

type sidebar_keys = "services" | "settings"

const sidebar_tabs = [
	{ key: "services", label: "My Services", icon: IconActivity },
	{ key: "settings", label: "Settings", icon: IconSettings },
]

const valid_tabs: sidebar_keys[] = ["services", "settings"]

const Dashboard = ({ user }: { user: User }) => {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const tabFromUrl = searchParams.get("tab") as sidebar_keys | null
	const initialTab = valid_tabs.includes(tabFromUrl as sidebar_keys) ? (tabFromUrl as sidebar_keys) : "services"
	const [selectedTab, setSelectedTab] = useState<sidebar_keys>(initialTab)
	const [mountedTabs, setMountedTabs] = useState<sidebar_keys[]>([initialTab])

	useEffect(() => {
		const tab = valid_tabs.includes(tabFromUrl as sidebar_keys) ? (tabFromUrl as sidebar_keys) : "services"
		setSelectedTab(tab)
		setMountedTabs((prev) => (prev.includes(tab) ? prev : [...prev, tab]))
		if (tabFromUrl !== tab)
			window.history.replaceState(null, "", `${pathname}?tab=${tab}`)
	}, [tabFromUrl])

	const selectTab = (key: sidebar_keys) => {
		setSelectedTab(key)
		setMountedTabs((prev) => (prev.includes(key) ? prev : [...prev, key]))
		const params = new URLSearchParams(searchParams.toString())
		params.set("tab", key)
		window.history.replaceState(null, "", `${pathname}?${params.toString()}`)
	}

	return (
		<div className="flex flex-1">
			<aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 border-r border-white/10 p-3 md:block">
				<nav className="space-y-1">
					{sidebar_tabs.map(({ key, label, icon: Icon }) => (
						<button key={key} onClick={() => selectTab(key as sidebar_keys)} className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${selectedTab === key ? "bg-white/5 text-white" : "text-neutral-400 hover:bg-white/5 hover:text-white"}`}>
							<Icon size={18} stroke={1.5} />
							{label}
						</button>
					))}
				</nav>
			</aside>
			<main className="w-full flex-1 p-6 pb-24 md:p-10">
				{mountedTabs.includes("services") && (
					<div className={selectedTab === "services" ? "block" : "hidden"}>
						<Suspense fallback={<ServicesSkeleton />}>
							<Services user={user} />
						</Suspense>
					</div>
				)}
				{mountedTabs.includes("settings") && (
					<div className={selectedTab === "settings" ? "block" : "hidden"}>
						<Settings user={user}/>
					</div>
				)}
			</main>
			<nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-background md:hidden">
				{sidebar_tabs.map(({ key, label, icon: Icon }) => (
					<button key={key} onClick={() => selectTab(key as sidebar_keys)} className={`flex flex-1 cursor-pointer flex-col items-center gap-1 py-3 transition-colors ${selectedTab === key ? "bg-white/5 text-white" : "text-neutral-400"}`}>
						<Icon size={20} stroke={1.5} />
						<span className="text-xs">{label}</span>
					</button>
				))}
			</nav>
		</div>
	)
}

export default Dashboard