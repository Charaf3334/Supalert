import { cache } from "react"
import { cookies } from "next/headers"

export interface User
{
	id: string
	role: string
	firstname: string
	lastname: string
	avatar_url: string | null
	email: string
	alert_email: string
}

export const getUser = cache(async () => {
	const cookieStore = await cookies()
	const token = cookieStore.get("access_token")?.value
	if (!token) 
		return null
	try 
    {
		const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {
			headers: { Cookie: `access_token=${token}` },
			cache: "no-store",
		})
		if (!res.ok) 
			return null
		const data = await res.json()
		return data.user as User
	} 
    catch 
    {
		return null
	}
})