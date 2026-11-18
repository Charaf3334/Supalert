import { Suspense } from "react"
import { getUser } from "@/lib/auth"
import Dashboard from "@/components/Dashboard"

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