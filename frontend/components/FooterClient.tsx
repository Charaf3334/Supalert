"use client"

import React, { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { IconSend } from "@tabler/icons-react"
import Logo from "@/components/Logo"
import Input from "@/components/Input"
import { usePathname } from "next/navigation"
import { formatWaiting } from "@/lib/formatWaiting"

const currentYear = new Date().getFullYear()
const MaxMessage = 2000

export default function FooterClient({ userEmail }: { userEmail: string | null }) {
	const pathname = usePathname()
	const [email, setEmail] = useState<string>("")
	const [emailError, setEmailError] = useState<string>("")
	const [message, setMessage] = useState<string>("")
	const [messageError, setMessageError] = useState<string>("")
	const [sending, setSending] = useState<boolean>(false)

	const toHide = ["/register", "/dashboard"]

	const handleSubmit = async (e: React.SyntheticEvent) => {
		e.preventDefault()
		const finalEmail = userEmail ?? email
		if (!userEmail && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
		{
			setEmailError("Enter a valid email")
			return
		}
		if (message.trim() === "")
		{
			setMessageError("Please send us a valid message")
			return
		}
		if (message.length > MaxMessage)
		{
			setMessageError(`Message must be ${MaxMessage} characters or less`)
			return
		}
		setSending(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/contact`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ email: finalEmail, message }),
			})
			if (res.status === 429)
			{
				const seconds = parseInt(res.headers.get("Retry-After") ?? "", 10)
				toast.error(Number.isFinite(seconds) && seconds > 0 ? `Too many messages. Please try again in ${formatWaiting(seconds)}.` : "Too many messages. Please try again in a few minutes.")
				return
			}
			if (!res.ok)
				throw new Error()
			setEmail("")
			setMessage("")
			toast.success("Message sent, thank you.")
		}
		catch
		{
			toast.error("Something went wrong. Try again.")
		}
		finally
		{
			setSending(false)
		}
	}

	if (toHide.includes(pathname))
		return null

	return (
		<footer className="border-t border-white/10">
			<div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
				<div>
					<h3 className="font-medium">Contact us</h3>
					<p className="mt-2 max-w-sm text-sm text-neutral-400">
						Have a question? Send us a message and we’ll get back to you{userEmail ? <> at <span className="text-neutral-300">{userEmail}</span></> : " by email"}. You can also write to us directly at <a href={`mailto:contact@${process.env.NEXT_PUBLIC_DOMAIN_NAME}`} className="text-neutral-300 transition-colors hover:text-white hover:underline">{`contact@${process.env.NEXT_PUBLIC_DOMAIN_NAME}`}</a>.
					</p>
					<p className="mt-3 max-w-sm text-xs text-neutral-500">
						Thanks for keeping it to one message. Repeated sends may temporarily limit the form.
					</p>
				</div>
				<form onSubmit={handleSubmit} noValidate className="space-y-3">
					{!userEmail && (
						<Input
							name="email"
							type="email"
							placeholder="Your email"
							value={email}
							onChange={(e) => {
								setEmail(e.target.value)
								setEmailError("")
							}}
							error={emailError}
						/>
					)}
					<Input
						name="message"
						multiline
						rows={3}
						placeholder="How can we help?"
						value={message}
						maxLength={MaxMessage}
						onChange={(e) => {
							setMessage(e.target.value.slice(0, MaxMessage))
							setMessageError("")
						}}
						error={messageError}
					/>
					<p className={`text-right text-xs ${message.length >= MaxMessage ? "text-red-400" : "text-neutral-500"}`}>
						{message.length}/{MaxMessage}
					</p>
					<button type="submit" disabled={sending} className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand/90 disabled:opacity-50">
						{sending ? "Sending..." : "Send"}
						<IconSend size={16} stroke={1.5} />
					</button>
				</form>
			</div>
			<div className="border-t border-white/10">
				<div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-neutral-500 md:flex-row">
					<div className="flex items-center gap-2">
						<Logo size={18} />
						<span>© {currentYear} Supalert. All rights reserved.</span>
					</div>
					<div className="flex items-center gap-6">
						<Link href="/privacy" className="transition-colors hover:text-white">
							Privacy Policy
						</Link>
						<Link href="/terms" className="transition-colors hover:text-white">
							Terms of Service
						</Link>
					</div>
				</div>
			</div>
		</footer>
	)
}