import { Controller, Get } from '@nestjs/common'
import { AppService } from './app.service'

@Controller()
export class AppController {
	
  	constructor(private appService: AppService) {}

	@Get()
	public serverHealth() {
		return this.appService.serverHealth()
	}
}
