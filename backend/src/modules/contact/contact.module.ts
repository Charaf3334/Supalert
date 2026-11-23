import { Module } from '@nestjs/common'
import { ContactController } from './contact.controller'
import { ContactService } from './contact.service'
import { ThrottlerModule } from '@nestjs/throttler'

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 10 * 60000, limit: 3 }])],
  controllers: [ContactController],
  providers: [ContactService]
})
export class ContactModule {}
