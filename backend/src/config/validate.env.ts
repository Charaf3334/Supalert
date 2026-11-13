const RequiredVariables = [
	'DATABASE_URL',
	'PORT',
]

export function validateEnv(env: Record<string, unknown>)
{
	const missing = RequiredVariables.filter((key) => !env[key])
	if (missing.length)
		throw new Error(`Missing environment variables: ${missing.join(', ')}`)
	return env
}