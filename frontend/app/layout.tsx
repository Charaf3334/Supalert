import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { Toaster } from "sonner"
import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react"
import { Suspense } from "react"

const dmSans = DM_Sans({
	variable: "--font-dm-sans",
	subsets: ["latin"],
})

export const metadata: Metadata = {
	title: "Supalert",
	description: "Get notified when your website goes down.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={`${dmSans.variable} h-full antialiased`}>
			<body className="min-h-full flex flex-col">
				<Suspense fallback={<div className="h-14 border-b border-white/10" />}>
					<Navbar />
				</Suspense>
				{children}
				<Suspense fallback={null}>
					<Footer />
				</Suspense>
				<Toaster
					position="bottom-right"
					icons={{
						success: <IconCircleCheck size={18} className="text-white" />,
						error: <IconAlertCircle size={18} className="text-white" />,
					}}
					toastOptions={{
						unstyled: true,
						classNames: {
							toast: "flex w-full items-center gap-3 rounded-md border px-4 py-3 text-sm text-white shadow-lg",
							success: "border-brand-light bg-brand",
							error: "border-red-500 bg-red-700",
						},
					}}
				/>
			</body>
		</html>
	)
}