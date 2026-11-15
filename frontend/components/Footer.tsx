import { getUser } from "@/lib/auth"
import FooterClient from "./FooterClient"

export default async function Footer() {
	const user = await getUser()
	return <FooterClient userEmail={user?.email ?? null} />
}