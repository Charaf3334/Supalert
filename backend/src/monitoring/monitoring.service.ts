import { Injectable } from '@nestjs/common'
import { Interval } from '@nestjs/schedule'
import type { monitors } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { isBlockedUrl } from '../utils/blocked_url'
import { Subject } from 'rxjs'
import { Prisma } from '@prisma/client'
import { FaviconService } from './favicon.service'

export interface MonitorUpdate
{
    id: string
    user_id: string
    status: string
    last_checked_at: Date
    avg_response_ms: number | null
    favicon_url: string | null
}

@Injectable()
export class MonitoringService {

    private running: boolean
    private monitorsToTake: number
    private timeout: number
    public updates: Subject<MonitorUpdate>
    private maxSamples: number

    constructor(private prisma: PrismaService, private favicons: FaviconService) {
        this.running = false
        this.updates = new Subject<MonitorUpdate>()
        this.monitorsToTake = 50
        this.timeout = 10000
        this.maxSamples = 100
    }

    @Interval(10000) // 10 seconds
    public async tick() {
        if (this.running)
            return
        this.running = true
        try
        {
            const due = await this.prisma.monitors.findMany({
                where: {
                    is_paused: false,
                    next_check_at: { lte: new Date() },
                },
                orderBy: { next_check_at: 'asc' },
                take: this.monitorsToTake,
            })
            await Promise.allSettled(due.map((monitor) => this.checkService(monitor)))
        }
        catch 
        {

        }
        finally
        {
            this.running = false
        }
    }

    private async checkService(monitor: monitors) {
        const { up, responseMs } = await this.isUp(monitor.url)
        const status = up ? 'UP' : 'DOWN'
        const favicon_url = up ? ((await this.favicons.resolve(monitor.url)) ?? monitor.favicon_url) : monitor.favicon_url
        const now = new Date()
        const step = monitor.interval_minutes * 60_000
        let next = (monitor.next_check_at ?? now).getTime() + step
        if (next <= now.getTime())
            next = now.getTime() + step
        const data: Prisma.monitorsUpdateManyMutationInput = {
            status,
            favicon_url,
            last_checked_at: now,
            next_check_at: new Date(next),
        }
        let avg = monitor.avg_response_ms
        if (responseMs !== null)
        {
            const samples = Math.min(monitor.response_samples, this.maxSamples)
            avg = ((monitor.avg_response_ms ?? 0) * samples + responseMs) / (samples + 1)
            data.avg_response_ms = avg
            data.response_samples = samples + 1
        }
        const result = await this.prisma.monitors.updateMany({
            where: {
                id: monitor.id,
                url: monitor.url,
                interval_minutes: monitor.interval_minutes,
            },
            data,
        })
        if (result.count === 0)
            return
        this.updates.next({ id: monitor.id, user_id: monitor.user_id, status, last_checked_at: now, avg_response_ms: avg, favicon_url })
        if (status === 'DOWN' && monitor.status !== 'DOWN')
            await this.notifyDown(monitor)
    }

    private async isUp(url: string): Promise<{ up: boolean, responseMs: number | null }> {
        try
        {
            if (await isBlockedUrl(url))
                return { up: false, responseMs: null }
            const start = performance.now()
            const res = await fetch(url, {
                redirect: 'manual',
                signal: AbortSignal.timeout(this.timeout),
            })
            const responseMs = performance.now() - start
            res.body?.cancel()
            return { up: res.status < 500, responseMs }
        }
        catch
        {
            return { up: false, responseMs: null }
        }
    }

    private async notifyDown(monitor: monitors) {
        const user = await this.prisma.users.findUnique({ where: { id: monitor.user_id } })
        if (!user)
            return
        const email = user.alert_email ?? user.email
        // send email here
    }
}