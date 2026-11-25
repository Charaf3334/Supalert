import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

export const alt = "Supalert | Website uptime monitoring with email alerts"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const brand_light = "#3ECF8E"

const services = [
	{ name: "Marketing site", url: "https://example.com", status: "Operational", color: "#22c55e", ms: 142 },
	{ name: "Public API", url: "https://api.example.com/health", status: "Operational", color: "#22c55e", ms: 87 },
	{ name: "Checkout", url: "https://shop.example.com", status: "Down", color: "#ef4444", ms: 1240 },
]

const font_path = (weight: number) => join(process.cwd(), "node_modules/@fontsource/dm-sans/files", `dm-sans-latin-${weight}-normal.woff`)

export default async function Image() {

	const [regular, semibold] = await Promise.all([readFile(font_path(400)), readFile(font_path(600))])

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "60px 70px",
					background: "#131513",
					color: "#ededed",
					fontFamily: "DM Sans",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", width: 600 }}>
					<div style={{ display: "flex", alignItems: "center", gap: 16 }}>
						<svg width={48} height={48} viewBox="0 0 120 120" fill="none">
							<defs>
								<linearGradient id="logo-top" x1="25" y1="18" x2="88" y2="68" gradientUnits="userSpaceOnUse">
									<stop offset="0%" stopColor="#3ECF8E" />
									<stop offset="100%" stopColor="#249E6A" />
								</linearGradient>
								<linearGradient id="logo-bottom" x1="95" y1="102" x2="32" y2="52" gradientUnits="userSpaceOnUse">
									<stop offset="0%" stopColor="#3ECF8E" />
									<stop offset="100%" stopColor="#1A7D53" />
								</linearGradient>
								<linearGradient id="logo-fold" x1="52" y1="56" x2="68" y2="64" gradientUnits="userSpaceOnUse">
									<stop offset="0%" stopColor="#0E4B32" stopOpacity="0.65" />
									<stop offset="100%" stopColor="#0E4B32" stopOpacity="0" />
								</linearGradient>
							</defs>
							<path d="M34 18H92L76 42H50L68 64H36L23 41Z" fill="url(#logo-top)" />
							<path d="M86 102H28L44 78H70L52 56H84L97 79Z" fill="url(#logo-bottom)" />
							<polygon points="52,56 61.3,56 68,64 58.7,64" fill="url(#logo-fold)" />
						</svg>
						<div style={{ fontSize: 38, fontWeight: 600, display: "flex" }}>Supalert</div>
					</div>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							marginTop: 36,
							fontSize: 66,
							fontWeight: 600,
							lineHeight: 1.1,
							letterSpacing: -2,
						}}
					>
						<div style={{ display: "flex" }}>Monitor your services.</div>
						<div style={{ display: "flex", color: brand_light }}>Know when they go down.</div>
					</div>
					<div style={{ display: "flex", marginTop: 32, fontSize: 28, color: "#a3a3a3", lineHeight: 1.4 }}>
						Website uptime monitoring with instant email alerts.
					</div>
				</div>
				<div style={{ display: "flex", flexDirection: "column", gap: 16, width: 420 }}>
					{services.map((s) => (
						<div
							key={s.name}
							style={{
								display: "flex",
								flexDirection: "column",
								gap: 8,
								padding: "20px 24px",
								borderRadius: 14,
								border: "1px solid rgba(255,255,255,0.12)",
								background: "rgba(255,255,255,0.03)",
							}}
						>
							<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
								<div style={{ display: "flex", fontSize: 24, fontWeight: 600 }}>{s.name}</div>
								<div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: s.color }}>{s.status}</div>
							</div>
							<div style={{ display: "flex", fontSize: 20, color: "#a3a3a3" }}>{s.url}</div>
							<div style={{ display: "flex", fontSize: 18, color: "#737373" }}>
								Avg response:&nbsp;<span style={{ color: "#d4d4d4" }}>{s.ms} ms</span>
							</div>
						</div>
					))}
				</div>
			</div>
		),
		{
			...size,
			fonts: [
				{ name: "DM Sans", data: regular, weight: 400, style: "normal" },
				{ name: "DM Sans", data: semibold, weight: 600, style: "normal" },
			],
		},
	)
}