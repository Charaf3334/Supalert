import { Injectable } from '@nestjs/common'
import type { Request, Response } from 'express'
import { EmailsService } from '../../emails/emails.service'
import { ContactDto } from './dto/contact.dto'
import { contactEmail } from '../../emails/emails'

@Injectable()
export class ContactService {

	constructor(private mailer: EmailsService) {}

	public async contact(req: Request, res: Response, body: ContactDto) {
		const { email, message } = body
		const sent = await this.mailer.send({
			from: 'Supalert Contact <noreply@supalert.co>',
			to: 'contact@supalert.co',
			replyTo: email,
			subject: `New contact message from ${email}`,
			text: `From: ${email}\n\n${message}`,
			html: contactEmail(email, message),
		})
		if (!sent)
			return res.status(500).json({success: false, message: 'Failed to send message'})
		return res.status(200).json({success: true, message: 'Your message has been sent successfully'})
	}
}