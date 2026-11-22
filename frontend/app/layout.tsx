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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
const title = "Supalert | Website uptime monitoring with email alerts"
const description = "Supalert watches your websites, APIs and health endpoints and emails you the moment one goes down. Add a URL, pick an interval, and know before your users do."

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: {
		default: title,
		template: "%s | Supalert",
	},
	description,
	applicationName: "Supalert",
	openGraph: {
		type: "website",
		siteName: "Supalert",
		url: "/",
		title,
		description,
		locale: "en_US",
	},
	twitter: {
		card: "summary_large_image",
		title,
		description,
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-image-preview": "large",
			"max-snippet": -1,
		},
	},
}

const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			"@id": `${siteUrl}/#website`,
			url: siteUrl,
			name: "Supalert",
		},
		{
			"@type": "SoftwareApplication",
			"@id": `${siteUrl}/#app`,
			name: "Supalert",
			url: siteUrl,
			description,
			applicationCategory: "DeveloperApplication",
			operatingSystem: "Web",
		},
	],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={`${dmSans.variable} h-full antialiased`}>
			<body className="min-h-full flex flex-col">
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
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