import { Injectable } from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'
import { getClientIp } from '../utils/client.ip'

@Injectable()
export class ThrottlerGuard_ extends ThrottlerGuard {

	protected async getTracker(req: any) {
		const userId = req.user?.id
		return userId ? `user:${userId}` : `ip:${getClientIp(req)}`
	}
}