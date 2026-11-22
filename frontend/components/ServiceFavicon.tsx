'use client'

import { IconWorld } from "@tabler/icons-react"
import { useEffect, useState } from "react"

const ServiceFavicon = ({ src, down, version }: { src: string | null; down: boolean; version: number }) => {
	const [failed, setFailed] = useState<boolean>(false)

	useEffect(() => {
		setFailed(false)
	}, [src, version])

	if (!src || down || failed)
		return <IconWorld size={20} stroke={1.5} className="shrink-0 text-neutral-500" />

	return (
		<img
			key={`${src}:${version}`}
			src={version > 0 && !src.startsWith("data:") ? `${src}${src.includes("?") ? "&" : "?"}v=${version}` : src}
			alt=""
			width={20}
			height={20}
			referrerPolicy="no-referrer"
			onError={() => setFailed(true)}
			className="size-5 shrink-0 rounded-sm object-contain"
		/>
	)
}

export default ServiceFavicon