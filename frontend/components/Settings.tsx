"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { IconUpload, IconX } from "@tabler/icons-react"
import type { User } from "@/lib/auth"
import Input from "@/components/Input"

gsap.registerPlugin(useGSAP)

const Settings = ({ user }: { user: User }) => {
	const router = useRouter()
	const ref = useRef<HTMLDivElement>(null)
	const fileInput = useRef<HTMLInputElement>(null)
	const [file, setFile] = useState<File | null>(null)
	const [preview, setPreview] = useState<string | null>(null)
	const [uploading, setUploading] = useState<boolean>(false)
	const [modalOpen, setModalOpen] = useState<boolean>(false)
	const [confirmEmail, setConfirmEmail] = useState<string>("")
	const [deleting, setDeleting] = useState<boolean>(false)

	const avatarSrc = preview || user.avatar_url

	useGSAP(() => {
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-settings]", { y: 16, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12 })
		})
	}, { scope: ref })

	useGSAP(() => {
		if (!preview)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.fromTo("[data-avatar]", { scale: 0.9 }, { scale: 1, duration: 0.5, ease: "back.out(2)" })
		})
	}, { scope: ref, dependencies: [preview] })

	useGSAP(() => {
		if (!modalOpen)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-overlay]", { opacity: 0, duration: 0.2, ease: "power1.out" })
			gsap.from("[data-panel]", { y: 12, scale: 0.97, opacity: 0, duration: 0.3, ease: "power3.out" })
		})
	}, { scope: ref, dependencies: [modalOpen] })

	useEffect(() => {
		if (!modalOpen)
			return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape")
				closeModal()
		}
		window.addEventListener("keydown", onKeyDown)
		return () => window.removeEventListener("keydown", onKeyDown)
	}, [modalOpen, deleting])

	const closeModal = () => {
		if (deleting)
			return
		setModalOpen(false)
		setConfirmEmail("")
	}

	const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		const picked = e.target.files?.[0]
		if (!picked)
			return
		if (!picked.type.startsWith("image/"))
		{
			toast.error("Please choose an image file.")
			return
		}
		if (picked.size > 5 * 1024 * 1024)
		{
			toast.error("Image must be under 5MB.")
			return
		}
		setFile(picked)
		setPreview(URL.createObjectURL(picked))
	}

	const uploadAvatar = async () => {
		if (!file)
			return
		setUploading(true)
		try
		{
			const formData = new FormData()
			formData.append("image", file)
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/profile`, {
				method: "POST",
				credentials: "include",
				body: formData,
			})
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success("Profile picture updated.")
			setFile(null)
			router.refresh()
		}
		catch
		{
			toast.error("Upload failed, try again later.")
		}
		finally
		{
			setUploading(false)
		}
	}

	const deleteAccount = async () => {
		setDeleting(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/delete-account`, {
				method: "DELETE",
				credentials: "include",
			})
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success("Your account has been deleted.")
			setModalOpen(false)
			router.push("/")
			router.refresh()
		}
		catch
		{
			toast.error("An error occurred, try again later.")
		}
		finally
		{
			setDeleting(false)
		}
	}

	return (
		<div ref={ref} className="w-full space-y-8">
			<div data-settings>
				<h1 className="text-2xl font-semibold text-white">Preferences</h1>
				<p className="mt-1 text-sm text-neutral-400">Manage your profile and your account.</p>
			</div>
			<section data-settings className="overflow-hidden rounded-lg border border-white/10 bg-white/2">
				<div className="border-b border-white/10 px-6 py-4">
					<h2 className="text-sm font-medium text-white">Profile picture</h2>
				</div>
				<div className="flex items-center gap-6 px-6 py-6">
					<button data-avatar type="button" onClick={() => fileInput.current?.click()} className="group relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full border border-white/10 bg-white/5">
						{avatarSrc ? (
							<img src={avatarSrc} alt={user.firstname} referrerPolicy="no-referrer" className="block h-full w-full object-cover" />
						) : (
							<span className="flex h-full w-full items-center justify-center bg-brand text-3xl font-medium text-white">
								{user.firstname[0].toUpperCase()}
							</span>
						)}
						<span className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
							<IconUpload size={22} stroke={1.5} />
						</span>
					</button>
					<input ref={fileInput} type="file" accept="image/*" onChange={onPickFile} className="hidden" />
					<div className="text-sm">
						<p className="text-white">Upload a new picture</p>
						<p className="mt-1 text-neutral-400">Click the picture to choose an image, then save. Max 5MB.</p>
					</div>
				</div>
				<div className="flex justify-end border-t border-white/10 bg-white/2 px-6 py-3">
					<button onClick={uploadAvatar} disabled={!file || uploading} className="cursor-pointer rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
						{uploading ? "Saving..." : "Save"}
					</button>
				</div>
			</section>
			<section data-settings className="overflow-hidden rounded-lg border border-red-500/30 bg-white/2">
				<div className="border-b border-red-500/30 bg-red-500/5 px-6 py-4">
					<h2 className="text-sm font-medium text-red-500">Danger zone</h2>
				</div>
				<div className="px-6 py-6 text-sm">
					<p className="text-white">Delete account</p>
					<p className="mt-1 text-neutral-400">
						This permanently removes your profile and all your monitored services. This action cannot be undone.
					</p>
				</div>
				<div className="flex justify-end border-t border-red-500/30 bg-white/2 px-6 py-3">
					<button onClick={() => setModalOpen(true)} className="cursor-pointer rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500 hover:text-white">
						Delete my account
					</button>
				</div>
			</section>
			{modalOpen && (
				<div data-overlay onClick={closeModal} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
					<div data-panel onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-background">
						<div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
							<h2 className="text-sm font-medium text-white">Delete your account?</h2>
							<button onClick={closeModal} className="cursor-pointer text-neutral-400 transition-colors hover:text-white">
								<IconX size={18} stroke={1.5} />
							</button>
						</div>
						<div className="space-y-4 px-6 py-6">
							<p className="text-sm text-neutral-400">
								This will permanently delete your profile and all your monitored services. This action cannot be undone.
							</p>
							<div>
								<p className="mb-2 text-sm text-neutral-400">
									Type <span className="font-mono text-white">{user.email}</span> to confirm.
								</p>
								<Input
									name="confirm_email"
									placeholder={user.email}
									value={confirmEmail}
									onChange={(e) => setConfirmEmail(e.target.value)}
								/>
							</div>
						</div>
						<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
							<button onClick={closeModal} disabled={deleting} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
								Cancel
							</button>
							<button onClick={deleteAccount} disabled={confirmEmail !== user.email || deleting} className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-red-600">
								{deleting ? "Deleting..." : "Delete account"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default Settings