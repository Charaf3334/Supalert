import { Injectable } from '@nestjs/common'

@Injectable()
export class AppService {
	public serverHealth() {
		return {success: true, message: 'Supalert server is up and running', time: new Date().toLocaleTimeString()}
	}
}
