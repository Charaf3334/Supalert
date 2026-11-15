import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

type Session = "valid" | "invalid" | "unknown"

async function checkSession(token?: string): Promise<Session> {
	if (!token)
		return "invalid"
	try
	{
		const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {
			headers: { Cookie: `access_token=${token}` },
			cache: "no-store",
		})
		if (res.ok)
			return "valid"
		if (res.status === 401 || res.status === 404)
			return "invalid"
		return "unknown"
	}
	catch
	{
		return "unknown"
	}
}

export async function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl
	const token = request.cookies.get("access_token")?.value
	const session = await checkSession(token)
	const loggedIn = session === "valid"

	const respond = (response: NextResponse) => {
		if (token && session === "invalid")
			response.cookies.delete("access_token")
		return response
	}

	if (pathname === "/register" && loggedIn)
		return NextResponse.redirect(new URL("/dashboard", request.url))
	if (pathname.startsWith("/dashboard") && !loggedIn)
		return respond(NextResponse.redirect(new URL("/register", request.url)))
	return respond(NextResponse.next())
}

export const config = {
	matcher: ["/register", "/dashboard/:path*"],
}