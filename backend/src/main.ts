import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { NestExpressApplication } from '@nestjs/platform-express'
import { ConfigService } from '@nestjs/config'
import { Request, Response, NextFunction } from 'express'
import { getClientIp } from './utils/client.ip'
import cookieParser from 'cookie-parser'
import { ValidationPipe } from '@nestjs/common'

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule)
	app.getHttpAdapter().getInstance().disable('x-powered-by')
	const env = app.get(ConfigService)
	const port = env.get<number>('PORT')!

	app.use(cookieParser())

	app.useGlobalPipes(new ValidationPipe({
		whitelist: true,
		forbidNonWhitelisted: true,
		transform: true
	}))

	app.enableCors({
		origin: [
			env.get<string>('FRONTEND_URL')!, 
		],
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
		credentials: true,
		exposedHeaders: ['Retry-After'],
	})

	if (env.get<string>('ENV') === 'production')
	{
		app.set('trust proxy', 1)

		app.use((req: Request, res: Response, next: NextFunction) => {
			const now = new Date()
			const formatted = now.toISOString().replace('T', ' ').replace(/\.\d+Z$/, '')
			const startingTime = process.hrtime.bigint()
			res.on('finish', () => {
				const elapsedTime = process.hrtime.bigint() - startingTime
				const ms = Number(elapsedTime) / 1e6
				console.log(`[${formatted}] - [${req.method}] ${req.originalUrl} - ${res.statusCode} ${res.statusMessage} - ${getClientIp(req)} - ${ms.toFixed(0)} ms`)
			})
			next()
		})
	}

	await app.listen(port)
}
bootstrap()