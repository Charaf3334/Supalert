const RequiredVariables = [
	'DATABASE_URL',
	'PORT',
	'ENV',
	'GOOGLE_CLIENT_ID',
	'GOOGLE_CLIENT_SECRET',
	'GOOGLE_CALLBACK_URL',
	'JWT_SECRET',
	'JWT_EXPIRING',
	'GITHUB_CLIENT_ID',
	'GITHUB_CLIENT_SECRET',
	'GITHUB_CALLBACK_URL',
	'FRONTEND_URL',
	'SUPABASE_URL',
	'SUPABASE_SERVICE_ROLE_KEY',
	'RESEND_API_KEY',
	'IMAGES_CDN_URL',
	'CHATBOT_API_KEY'
]

export function validateEnv(env: Record<string, unknown>)
{
	const missing = RequiredVariables.filter((key) => !env[key])
	if (missing.length)
		throw new Error(`Missing environment variables: ${missing.join(', ')}`)
	return env
}