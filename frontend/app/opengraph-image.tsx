import { ImageResponse } from "next/og"

export const alt = "Supalert | Website uptime monitoring with email alerts"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const brand_light = "#3ECF8E"

const services = [
	{ name: "Marketing site", url: "https://example.com", status: "Operational", color: "#22c55e", ms: 142 },
	{ name: "Public API", url: "https://api.example.com/health", status: "Operational", color: "#22c55e", ms: 87 },
	{ name: "Checkout", url: "https://shop.example.com", status: "Down", color: "#ef4444", ms: 1240 },
]

export default function Image() {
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
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", width: 600 }}>
					<div style={{ display: "flex", alignItems: "center", gap: 14 }}>
						<div style={{ width: 18, height: 18, borderRadius: 9, background: brand_light, display: "flex" }} />
						<div style={{ fontSize: 36, fontWeight: 600, color: "#d4d4d4", display: "flex" }}>Supalert</div>
					</div>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							marginTop: 36,
							fontSize: 66,
							fontWeight: 700,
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
		size,
	)
}