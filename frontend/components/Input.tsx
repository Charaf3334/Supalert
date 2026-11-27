interface Props
{
	name: string
	type?: string
	placeholder?: string
	rows?: number
	value?: string
	multiline?: boolean
	error?: string
	maxLength?: number
	autoComplete?: string
	onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

export default function Input({ multiline, error, ...props }: Props) {
	const style = `w-full rounded-md border bg-transparent px-3 py-2 text-sm text-white placeholder:text-neutral-500 outline-none transition-colors ${
		error ? "border-red-500" : "border-white/10 focus:border-brand-light"
	}`

	return (
		<div>
			{multiline ? (
				<textarea {...props} className={`${style} resize-none`} />
			) : (
				<input {...props} className={style} />
			)}
			{error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
		</div>
	)
}