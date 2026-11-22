import { Module } from '@nestjs/common'
import { MonitoringService } from './monitoring.service'
import { PrismaService } from '../prisma/prisma.service'
import { FaviconService } from './favicon.service'

@Module({
    providers: [MonitoringService, PrismaService, FaviconService],
    exports: [MonitoringService],
})
export class MonitoringModule {}