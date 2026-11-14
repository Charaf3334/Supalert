export default function Logo({ size = 120 }: { size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 120 120" fill="none">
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
	)
}