import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ConfigModule } from '@nestjs/config'
import { validateEnv } from './config/validate.env'
import { PrismaModule } from './prisma/prisma.module'

@Module({
	imports: [
		ConfigModule.forRoot({ 
			isGlobal: true,
			validate: validateEnv
		}),
		PrismaModule
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}