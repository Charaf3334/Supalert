import { Controller, Get, Post, UseGuards, Req, Res, Body, Patch, Param } from '@nestjs/common'
import { ServicesService } from './services.service'
import { AuthGuard } from '../../guards/auth.guard'
import type { Request, Response } from 'express'
import { CreateServiceDto } from './dto/create-service.dto'
import { UpdateServiceDto } from './dto/update-service.dto'

@Controller('services')
export class ServicesController {

    constructor(private servicesService: ServicesService) {}

    @Get('/')
    @UseGuards(AuthGuard)
    public myServices(@Req() req: Request, @Res() res: Response) {
        return this.servicesService.myServices(req, res)
    }

    @Post('/')
    @UseGuards(AuthGuard)
    public createService(@Req() req: Request, @Res() res: Response, @Body() body: CreateServiceDto) {
        return this.servicesService.createService(req, res, body)
    }

    @Patch('/:id')
    @UseGuards(AuthGuard)
    public updateService(@Req() req: Request, @Res() res: Response, @Param('id') id: string, @Body() body: UpdateServiceDto) {
        return this.servicesService.updateService(req, res, id, body)
    }
}