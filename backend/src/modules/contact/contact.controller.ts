import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common'
import { ContactDto } from './dto/contact.dto'
import { ContactService } from './contact.service'
import type { Request, Response } from 'express'
import { ThrottlerGuard_ } from '../../guards/throttler.guard'
import { Throttle } from '@nestjs/throttler'
import { OptionalGuard } from '../../guards/optionalauth.guard'
import { ChatbotDto } from './dto/chatbot.dto'

@Controller('contact')
export class ContactController {

	constructor(private contactService: ContactService) {}

	@Post('/')
	@UseGuards(ThrottlerGuard_)
	@Throttle({ 
		default: { 
			limit: 3,
			ttl: 10 * 60000, 
			blockDuration: 5 * 60000 
		} 
	})
	public contact(@Req() req: Request, @Res() res: Response, @Body() body: ContactDto) {
		return this.contactService.contact(req, res, body)
	}

	@Post('/chatbot')
	@UseGuards(OptionalGuard, ThrottlerGuard_)
	@Throttle({
		default: {
			limit: 15,
			ttl: 5 * 60000,
			blockDuration: 5 * 60000
		}
	})
	public chatbot(@Req() req: Request, @Res() res: Response, @Body() body: ChatbotDto) {
		return this.contactService.chatbot(req, res, body)
	}
}