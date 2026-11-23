export function formatDuration(ms: number) {
	const minutes = Math.max(1, Math.round(ms / 60_000))
	if (minutes < 60)
		return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	if (hours < 24)
		return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`
	const days = Math.floor(hours / 24)
	return hours % 24 ? `${days} d ${hours % 24} h` : `${days} d`
}