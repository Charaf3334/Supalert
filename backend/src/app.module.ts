import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ConfigModule } from '@nestjs/config'
import { validateEnv } from './config/validate.env'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './modules/auth/auth.module'
import { BlacklisterModule } from './cache/blacklister.module'
import { ServicesModule } from './modules/services/services.module'
import { ScheduleModule } from '@nestjs/schedule'
import { MonitoringModule } from './monitoring/monitoring.module'
import { ContactModule } from './modules/contact/contact.module'
import { EmailsModule } from './emails/emails.module'

@Module({
	imports: [
		ConfigModule.forRoot({ 
			isGlobal: true,
			validate: validateEnv
		}),
		ScheduleModule.forRoot(),
		PrismaModule,
		AuthModule,
		BlacklisterModule,
		ServicesModule,
		MonitoringModule,
		ContactModule,
		EmailsModule
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}