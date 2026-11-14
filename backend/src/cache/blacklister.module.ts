import { Global, Module } from '@nestjs/common'
import { BlacklisterService } from './blacklister.service'

@Global()
@Module({
	providers: [BlacklisterService],
	exports: [BlacklisterService],
})
export class BlacklisterModule {}