import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { MonitoringModule } from '../../monitoring/monitoring.module';

@Module({
  imports: [MonitoringModule],
  controllers: [ServicesController],
  providers: [ServicesService]
})
export class ServicesModule {}
