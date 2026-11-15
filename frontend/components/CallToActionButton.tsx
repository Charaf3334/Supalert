import Link from "next/link"
import { IconArrowRight } from "@tabler/icons-react"
import { getUser } from "@/lib/auth"

interface Props 
{
	guest: string
	member: string
	arrow?: boolean
}

export default async function CallToActionButton({ guest, member, arrow }: Props) {
	const user = await getUser()

	return (
		<Link href={user ? "/dashboard" : "/register"} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand/90">
			{user ? member : guest}
			{arrow && <IconArrowRight size={16} stroke={2} />}
		</Link>
	)
}