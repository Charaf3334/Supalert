import { Suspense } from "react"
import { getUser } from "@/lib/auth"
import Dashboard from "@/components/Dashboard"

export const metadata = {
	title: "Dashboard",
	robots: { index: false, follow: false },
}

async function Content() {
	const user = await getUser()
	if (!user)
		return null
	return <Dashboard user={user} />
}

export default function page() {
	return (
		<Suspense>
			<Content />
		</Suspense>
	)
}