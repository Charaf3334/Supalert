import { Injectable } from '@nestjs/common'
import type { Request, Response } from 'express'
import { PrismaService } from '../../prisma/prisma.service'
import { CreateServiceDto } from './dto/create-service.dto'
import { UpdateServiceDto } from './dto/update-service.dto'

@Injectable()
export class ServicesService {

    constructor(private prisma: PrismaService) {}

    public async myServices(req: Request, res: Response) {
        if (req.user.role !== 'USER')
            return res.status(401).json({success: false, message: 'Only users are authorized to view their monitored services'})
        const limit = 9
        const parsed = parseInt(req.query.page as string, 10)
        const page = Number.isInteger(parsed) && parsed > 0 ? parsed : 1
        const status = req.query.status as string
        const where = {
            user_id: req.user.id,
            ...(status === 'PAUSED' ? { is_paused: true } : {}),
            ...(['PENDING', 'UP', 'DOWN'].includes(status) ? { is_paused: false, status: status as 'PENDING' | 'UP' | 'DOWN' } : {}),
        }
        try
        {
            const [services, total] = await this.prisma.$transaction([
                this.prisma.monitors.findMany({
                    where,
                    orderBy: [
                        { created_at: 'desc' },
                        { id: 'desc' }
                    ],
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.monitors.count({ where }),
            ])
            return res.status(200).json({success: true, services, page, total_pages: Math.max(1, Math.ceil(total / limit))})
        }
        catch
        {
            return res.status(500).json({success: false, message: 'An error occurred while trying to fetch services'})
        }
    }

    public async createService(req: Request, res: Response, body: CreateServiceDto) {
        if (req.user.role !== 'USER')
            return res.status(401).json({success: false, message: 'Only users are authorized to create a service'})
        try
        {
            const monitor = await this.prisma.monitors.create({
                data: {
                    user_id: req.user.id,
                    name: body.name,
                    url: body.url,
                    interval_minutes: body.interval_minutes,
                },
            })
            return res.status(201).json({success: true, message: `Service ${monitor.name} created successfully`, service: monitor})
        }
        catch (error: any)
        {
            if (error.code === 'P2002')
                return res.status(409).json({success: false, message: 'You are already monitoring this URL'})
            return res.status(500).json({success: false, message: 'An error occurred while creating the service'})
        }
    }

    public async updateService(req: Request, res: Response, id: string, body: UpdateServiceDto) {
        if (req.user.role !== 'USER')
            return res.status(401).json({success: false, message: 'Only users are authorized to update a service'})
        try
        {
            const current = await this.prisma.monitors.findFirst({
                where: { 
                    id, 
                    user_id: req.user.id 
                },
            })
            if (!current)
                return res.status(404).json({success: false, message: 'Service not found'})
            const urlChanged = body.url !== undefined && body.url !== current.url
            const resumed = current.is_paused && body.is_paused === false
            const reset = urlChanged || resumed
            const intervalChanged = body.interval_minutes !== undefined && body.interval_minutes !== current.interval_minutes
            const rescheduled = intervalChanged ? (current.last_checked_at ? new Date(current.last_checked_at.getTime() + body.interval_minutes! * 60_000) : new Date()) : undefined
            const monitor = await this.prisma.monitors.update({
                where: { id },
                data: {
                    name: body.name,
                    url: body.url,
                    interval_minutes: body.interval_minutes,
                    is_paused: body.is_paused,
                    status: reset ? 'PENDING' : undefined,
                    down_since: reset ? null : undefined,
                    next_check_at: reset ? new Date() : rescheduled,
                    last_checked_at: urlChanged ? null : undefined,
                    avg_response_ms: urlChanged ? null : undefined,
                    response_samples: urlChanged ? 0 : undefined,
                    favicon_url: urlChanged ? null : undefined
                },
            })
            return res.status(200).json({success: true, message: `Service ${monitor.name} updated successfully`, service: monitor})
        }
        catch (error: any)
        {
            if (error.code === 'P2002')
                return res.status(409).json({success: false, message: 'You are already monitoring this URL'})
            return res.status(500).json({success: false, message: 'An error occurred while updating the service'})
        }
    }

    public async deleteService(req: Request, res: Response, id: string) {
        if (req.user.role !== 'USER')
            return res.status(401).json({success: false, message: 'Only users are authorized to delete a service'})
        try
        {
            const service = await this.prisma.monitors.findFirst({
                where: {
                    id,
                    user_id: req.user.id
                },
            })
            if (!service)
                return res.status(404).json({success: false, message: 'Service not found'})
            await this.prisma.monitors.delete({
                where: { 
                    id 
                }
            })
            return res.status(200).json({success: true, message: `Service ${service.name} deleted successfully`})
        }
        catch
        {
            return res.status(500).json({success: false, message: 'An error occurred while deleting the service'})
        }
    }
}