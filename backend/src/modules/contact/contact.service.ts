import { Injectable } from '@nestjs/common'
import { Resend } from 'resend'
import { ConfigService } from '@nestjs/config'
import type { Request, Response } from 'express'
import { ContactDto } from './dto/contact.dto'

@Injectable()
export class ContactService {

	private resend: Resend

	constructor(private env: ConfigService) {
		this.resend = new Resend(this.env.get<string>('RESEND_API_KEY'))
	}

	public async contact(req: Request, res: Response, body: ContactDto) {
		const { email, message } = body
		const { error } = await this.resend.emails.send({
			from: 'Supalert Contact <noreply@supalert.co>',
			to: 'contact@supalert.co',
			replyTo: email,
			subject: `New contact message from ${email}`,
			text: `From: ${email}\n\n${message}`,
		})
		if (error)
			return res.status(500).json({success: false, message: 'Failed to send message'})
		return res.status(200).json({success: true, message: 'Your message has been sent successfully'})
	}
}