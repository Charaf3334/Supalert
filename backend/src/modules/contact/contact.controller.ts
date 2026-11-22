import { Body, Controller, Post, Req, Res } from '@nestjs/common'
import { ContactDto } from './dto/contact.dto'
import { ContactService } from './contact.service'
import type { Request, Response } from 'express'

@Controller('contact')
export class ContactController {

	constructor(private contactService: ContactService) {}

	@Post('/')
	// rate limiter should be added here later
	public contact(@Req() req: Request, @Res() res: Response, @Body() body: ContactDto) {
		return this.contactService.contact(req, res, body)
	}
}