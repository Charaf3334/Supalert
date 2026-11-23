import { Controller, Get, Post, UseGuards, Req, Res, Body, Patch, Param, Delete } from '@nestjs/common'
import { ServicesService } from './services.service'
import { AuthGuard } from '../../guards/auth.guard'
import type { Request, Response } from 'express'
import { CreateServiceDto } from './dto/create-service.dto'
import { UpdateServiceDto } from './dto/update-service.dto'
import { Sse } from '@nestjs/common'
import { filter, map } from 'rxjs'
import { MonitoringService } from '../../monitoring/monitoring.service'
import { ThrottlerGuard_ } from '../../guards/throttler.guard'
import { Throttle } from '@nestjs/throttler'

@Controller('services')
export class ServicesController {

    constructor(private servicesService: ServicesService, private monitoringService: MonitoringService) {}

    @Get('/')
    @UseGuards(AuthGuard)
    public myServices(@Req() req: Request, @Res() res: Response) {
        return this.servicesService.myServices(req, res)
    }

    @Post('/')
    @UseGuards(AuthGuard)
    @UseGuards(ThrottlerGuard_)
    @Throttle({
        default: {
            limit: 50,
            ttl: 10 * 60000,
            blockDuration: 5 * 60000
        }
    })
    public createService(@Req() req: Request, @Res() res: Response, @Body() body: CreateServiceDto) {
        return this.servicesService.createService(req, res, body)
    }

    @Patch('/:id')
    @UseGuards(AuthGuard)
    public updateService(@Req() req: Request, @Res() res: Response, @Param('id') id: string, @Body() body: UpdateServiceDto) {
        return this.servicesService.updateService(req, res, id, body)
    }

    @Delete('/:id')
    @UseGuards(AuthGuard)
    public deleteService(@Req() req: Request, @Res() res: Response, @Param('id') id: string) {
        return this.servicesService.deleteService(req, res, id)
    }

    @Sse('stream')
    @UseGuards(AuthGuard)
    public stream(@Req() req: Request) {
        const userId = req.user.id
        return this.monitoringService.updates.pipe(
            filter((update) => update.user_id === userId),
            map((update) => ({ data: { id: update.id, status: update.status, last_checked_at: update.last_checked_at, avg_response_ms: update.avg_response_ms, favicon_url: update.favicon_url } })),
        )
    }
}