"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { IconUpload, IconX } from "@tabler/icons-react"
import type { User } from "@/lib/auth"
import Input from "@/components/Input"
import Cropper from "react-easy-crop"
import type { Area } from "react-easy-crop"

gsap.registerPlugin(useGSAP)

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"]

const cropImage = (src: string, area: Area): Promise<File> => new Promise((resolve, reject) => {
	const img = new Image()
	img.onload = () => {
		const canvas = document.createElement("canvas")
		canvas.width = 512
		canvas.height = 512
		canvas.getContext("2d")!.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, 512, 512)
		canvas.toBlob((blob) => blob ? resolve(new File([blob], "avatar.webp", { type: blob.type })) : reject(), "image/webp", 0.8)
	}
	img.onerror = reject
	img.src = src
})

const preloadImage = (src: string): Promise<void> => new Promise((resolve) => {
	const img = new Image()
	img.onload = () => resolve()
	img.onerror = () => resolve()
	img.src = src
})

const Settings = ({ user }: { user: User }) => {
	const router = useRouter()
	const [refreshing, startRefresh] = useTransition()
	const ref = useRef<HTMLDivElement>(null)
	const fileInput = useRef<HTMLInputElement>(null)
	const [file, setFile] = useState<File | null>(null)
	const [preview, setPreview] = useState<string | null>(null)
	const [uploading, setUploading] = useState<boolean>(false)
	const [modalOpen, setModalOpen] = useState<boolean>(false)
	const [confirmEmail, setConfirmEmail] = useState<string>("")
	const [deleting, setDeleting] = useState<boolean>(false)
	const [alertEmail, setAlertEmail] = useState<string>(user.alert_email)
	const [savingEmail, setSavingEmail] = useState<boolean>(false)
	const [alertEmailError, setAlertEmailError] = useState<string>('')
	const [cropSrc, setCropSrc] = useState<string | null>(null)
	const [crop, setCrop] = useState({ x: 0, y: 0 })
	const [zoom, setZoom] = useState<number>(1)
	const [croppedArea, setCroppedArea] = useState<Area | null>(null)
	const [removing, setRemoving] = useState<boolean>(false)
	const [removeModalOpen, setRemoveModalOpen] = useState<boolean>(false)
	const [removed, setRemoved] = useState<boolean>(false)
	const closing = useRef<boolean>(false)

	const avatarSrc = removed ? null : (preview || user.avatar_url)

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
		if (!modalOpen && !cropSrc && !removeModalOpen)
			return
		const mm = gsap.matchMedia()
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			gsap.from("[data-overlay]", { opacity: 0, duration: 0.2, ease: "power1.out" })
			gsap.from("[data-panel]", { y: 12, scale: 0.97, opacity: 0, duration: 0.3, ease: "power3.out" })
		})
	}, { scope: ref, dependencies: [modalOpen, cropSrc, removeModalOpen] })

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

	useEffect(() => {
		if (!removeModalOpen)
			return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape" && !removing)
				hideRemove()
		}
		window.addEventListener("keydown", onKeyDown)
		return () => window.removeEventListener("keydown", onKeyDown)
	}, [removeModalOpen, removing])

	useEffect(() => {
		setPreview(null)
		setRemoved(false)
	}, [user.avatar_url])

	const animateOut = (onDone: () => void) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		{
			onDone()
			return
		}
		const q = gsap.utils.selector(ref)
		gsap.timeline({ onComplete: onDone })
			.to(q("[data-overlay]"), { opacity: 0, duration: 0.2, ease: "power1.in" }, 0)
			.to(q("[data-panel]"), { y: 12, scale: 0.97, opacity: 0, duration: 0.2, ease: "power3.in" }, 0)
	}

	const hideModal = () => {
		if (closing.current)
			return
		closing.current = true
		animateOut(() => {
			closing.current = false
			setModalOpen(false)
			setConfirmEmail("")
		})
	}

	const closeModal = () => {
		if (deleting)
			return
		hideModal()
	}

	const closeCrop = () => {
		if (closing.current)
			return
		closing.current = true
		animateOut(() => {
			closing.current = false
			if (cropSrc)
				URL.revokeObjectURL(cropSrc)
			setCropSrc(null)
			setCrop({ x: 0, y: 0 })
			setZoom(1)
		})
	}

	const hideRemove = () => {
		if (closing.current)
			return
		closing.current = true
		animateOut(() => {
			closing.current = false
			setRemoveModalOpen(false)
		})
	}

	const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		const picked = e.target.files?.[0]
		e.target.value = ""
		if (!picked)
			return
		if (!ALLOWED_TYPES.includes(picked.type))
		{
			toast.error("Only PNG, JPEG, JPG and WebP images are allowed.")
			return
		}
		if (picked.size > 5 * 1024 * 1024)
		{
			toast.error("Image must be under 5MB.")
			return
		}
		setCropSrc(URL.createObjectURL(picked))
	}

	const applyCrop = async () => {
		if (!cropSrc || !croppedArea)
			return
		try
		{
			const cropped = await cropImage(cropSrc, croppedArea)
			setFile(cropped)
			setPreview(URL.createObjectURL(cropped))
			closeCrop()
		}
		catch
		{
			toast.error("Could not crop the image.")
		}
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
			if (data.avatar_url)
				await preloadImage(data.avatar_url)
			toast.success(data.message)
			setFile(null)
			startRefresh(() => router.refresh())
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

	const removeAvatar = async () => {
		if (closing.current)
			return
		setRemoving(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/profile`, {
				method: "DELETE",
				credentials: "include",
			})
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success(data.message)
			setFile(null)
			setPreview(null)
			setRemoved(true)
			hideRemove()
			startRefresh(() => router.refresh())
		}
		catch
		{
			toast.error("An error occurred, try again later.")
		}
		finally
		{
			setRemoving(false)
		}
	}

	const updateAlertEmail = async () => {
		const value = alertEmail.trim()
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value))
		{
			setAlertEmailError("Please enter a valid email address.")
			return
		}
		setSavingEmail(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/alert-email`, {
				method: "PATCH",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: value }),
			})
			const data = await res.json()
			if (!res.ok)
			{
				toast.error(data.message)
				return
			}
			toast.success(data.message)
			router.refresh()
		}
		catch
		{
			toast.error("An error occurred, try again later.")
		}
		finally
		{
			setSavingEmail(false)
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
			hideModal()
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
					<input ref={fileInput} type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" onChange={onPickFile} className="hidden" />
					<div className="text-sm">
						<p className="text-white">Upload a new picture</p>
						<p className="mt-1 text-neutral-400">Click the picture to choose an image, then save. Max 5MB.</p>
					</div>
				</div>
				<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
					{user.avatar_url && (
						<button onClick={() => setRemoveModalOpen(true)} disabled={removing || uploading || refreshing} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-neutral-300 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40">
							Remove picture
						</button>
					)}
					<button onClick={uploadAvatar} disabled={!file || uploading || removing || refreshing} className="cursor-pointer rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
						{uploading || refreshing ? "Saving..." : "Save new picture"}
					</button>
				</div>
			</section>
			<section data-settings className="overflow-hidden rounded-lg border border-white/10 bg-white/2">
				<div className="border-b border-white/10 px-6 py-4">
					<h2 className="text-sm font-medium text-white">Alert email</h2>
				</div>
				<div className="space-y-4 px-6 py-6">
					<div className="text-sm">
						<p className="text-white">Change your alerting email</p>
						<p className="mt-1 text-neutral-400">This is where we send you an email when one of your services goes down.</p>
					</div>
					<Input
						name="alert_email"
						placeholder={user.email}
						value={alertEmail}
						onChange={(e) => {setAlertEmail(e.target.value); setAlertEmailError('')}}
						error={alertEmailError}
					/>
				</div>
				<div className="flex justify-end border-t border-white/10 bg-white/2 px-6 py-3">
					<button onClick={updateAlertEmail} disabled={!alertEmail.trim() || alertEmail.trim() === user.alert_email || savingEmail} className="cursor-pointer rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
						{savingEmail ? "Saving..." : "Save new email"}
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
			{cropSrc && (
				<div data-overlay onClick={closeCrop} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
					<div data-panel onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-background">
						<div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
							<h2 className="text-sm font-medium text-white">Adjust your picture</h2>
							<button onClick={closeCrop} className="cursor-pointer text-neutral-400 transition-colors hover:text-white">
								<IconX size={18} stroke={1.5} />
							</button>
						</div>
						<div className="space-y-4 px-6 py-6">
							<div className="relative h-72 w-full overflow-hidden rounded-md border border-white/10 bg-white/5">
								<Cropper
									image={cropSrc}
									crop={crop}
									zoom={zoom}
									aspect={1}
									cropShape="round"
									showGrid={false}
									style={{ cropAreaStyle: { border: "2px solid var(--color-brand-light)" } }}
									onCropChange={setCrop}
									onZoomChange={setZoom}
									onCropComplete={(_, pixels) => setCroppedArea(pixels)}
								/>
							</div>
							<div className="flex items-center gap-3">
								<span className="text-sm text-neutral-400">Zoom</span>
								<input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full cursor-pointer accent-brand-light" />
							</div>
							<p className="text-sm text-neutral-400">Drag to move the picture, then choose the zoom you want.</p>
						</div>
						<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
							<button onClick={closeCrop} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5">
								Cancel
							</button>
							<button onClick={applyCrop} className="cursor-pointer rounded-md bg-brand-light px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90">
								Apply
							</button>
						</div>
					</div>
				</div>
			)}
			{removeModalOpen && (
				<div data-overlay onClick={() => !removing && hideRemove()} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
					<div data-panel onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-background">
						<div className="space-y-2 px-6 py-6">
							<h2 className="text-sm font-medium text-white">Remove profile picture</h2>
							<p className="text-sm text-neutral-400">Are you sure you want to remove your profile picture? You can upload a new one at any time.</p>
						</div>
						<div className="flex justify-end gap-2 border-t border-white/10 bg-white/2 px-6 py-3">
							<button onClick={hideRemove} disabled={removing} className="cursor-pointer rounded-md border border-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
								Cancel
							</button>
							<button onClick={removeAvatar} disabled={removing} className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
								{removing ? "Removing..." : "Remove"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

export default Settings