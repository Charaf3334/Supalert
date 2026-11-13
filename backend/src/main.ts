import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { NestExpressApplication } from '@nestjs/platform-express'
import { ConfigService } from '@nestjs/config'

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule)
	app.getHttpAdapter().getInstance().disable('x-powered-by')
	const env = app.get(ConfigService)
	const port = env.get<number>('PORT')!
	await app.listen(port)
}
void bootstrap()