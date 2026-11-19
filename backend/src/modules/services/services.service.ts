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
        try
        {
            const services = await this.prisma.monitors.findMany({
                where: {
                    user_id: req.user.id
                },
                orderBy: [
                    { created_at: 'desc' },
                    { id: 'desc' }
                ],
            })
            return res.status(200).json({success: true, services})
        }
        catch
        {
            return res.status(500).json({success: false, message: 'An error occurred while trying to fetch services'})
        }
    }

    public async createService(req: Request, res: Response, body: CreateServiceDto) {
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
            return res.status(201).json({success: true, message: 'Service created successfully', service: monitor})
        }
        catch (error: any)
        {
            if (error.code === 'P2002')
                return res.status(409).json({success: false, message: 'You are already monitoring this URL'})
            return res.status(500).json({success: false, message: 'An error occurred while creating the service'})
        }
    }

    public async updateService(req: Request, res: Response, id: string, body: UpdateServiceDto) {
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
            const monitor = await this.prisma.monitors.update({
                where: { id },
                data: {
                    name: body.name,
                    url: body.url,
                    interval_minutes: body.interval_minutes,
                    is_paused: body.is_paused,
                    status: urlChanged ? 'PENDING' : undefined,
                    last_checked_at: urlChanged ? null : undefined,
                    next_check_at: urlChanged ? new Date() : undefined,
                },
            })
            return res.status(200).json({success: true, message: 'Service updated successfully', service: monitor})
        }
        catch (error: any)
        {
            if (error.code === 'P2002')
                return res.status(409).json({success: false, message: 'You are already monitoring this URL'})
            return res.status(500).json({success: false, message: 'An error occurred while updating the service'})
        }
    }
}