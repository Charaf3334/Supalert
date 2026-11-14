import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"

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
				<Navbar />
				{children}
			</body>
		</html>
	)
}