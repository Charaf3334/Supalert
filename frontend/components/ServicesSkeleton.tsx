const ServicesSkeleton = () => {
	return (
		<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
			{[0, 1, 2].map((i) => (
				<div key={i} className="animate-pulse overflow-hidden rounded-lg border border-white/10 bg-white/2">
					<div className="space-y-3 px-5 py-5">
						<div className="flex items-center justify-between gap-4">
							<div className="h-4 w-32 rounded bg-white/10" />
							<div className="h-5 w-16 rounded-full bg-white/10" />
						</div>
						<div className="h-3.5 w-48 max-w-full rounded bg-white/5" />
					</div>
					<div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
						<div className="h-3 w-32 rounded bg-white/5" />
						<div className="h-7 w-7 rounded-md bg-white/5" />
					</div>
				</div>
			))}
		</div>
	)
}

export default ServicesSkeleton