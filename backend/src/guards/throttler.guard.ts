import { ExecutionContext, Injectable } from '@nestjs/common'
import { ThrottlerException, ThrottlerGuard } from '@nestjs/throttler'
import { getClientIp } from '../utils/client.ip'

// repeat spammers get banned for 5 min, then 15 min, 1 h, 6 h and 24 h. strikes reset after 7 days without a ban

const LADDER = [5, 15, 60, 360, 1440].map((m) => m * 60000)
const MEMORY = 7 * 24 * 60 * 60000

@Injectable()
export class ThrottlerGuard_ extends ThrottlerGuard {

    private offenders = new Map<string, { strikes: number, until: number }>()

    protected async getTracker(req: any) {
        return req.currentTracker
    }

    private ban(res: any, ms: number) {
        res.setHeader('Retry-After', Math.ceil(ms / 1000))
        return new ThrottlerException()
    }

    private cleanup(now: number) {
        for (const [key, value] of this.offenders)
		{
            if (value.until + MEMORY < now)
                this.offenders.delete(key)
		}
    }

    private strike(key: string, now: number) {
        const strikes = (this.offenders.get(key)?.strikes ?? 0) + 1
        const ms = LADDER[Math.min(strikes, LADDER.length) - 1]
        this.offenders.set(key, { strikes, until: now + ms })
        return ms
    }

    public async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest()
        const res = context.switchToHttp().getResponse()
        const now = Date.now()
        const prefix = `${context.getClass().name}:${context.getHandler().name}:`
        const trackers = [`ip:${getClientIp(req)}`]
        if (req.user?.id)
            trackers.push(`user:${req.user.id}`)
        for (const t of trackers)
        {
            const offender = this.offenders.get(prefix + t)
            if (offender && offender.until > now)
                throw this.ban(res, offender.until - now)
        }
        const tripped: string[] = []
        for (const t of trackers)
        {
            req.currentTracker = t
            try
            {
                await super.canActivate(context)
            }
            catch (err)
            {
                if (!(err instanceof(ThrottlerException)))
                    throw err
                tripped.push(t)
            }
        }
        if (!tripped.length)
            return true
        this.cleanup(now)
        throw this.ban(res, Math.max(...tripped.map((t) => this.strike(prefix + t, now))))
    }
}