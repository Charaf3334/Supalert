import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Resend } from 'resend'

interface SendEmailOptions 
{
	to: string | string[]
	subject: string
	text: string
	html?: string
	from?: string
	replyTo?: string
}

@Injectable()
export class EmailsService {

	private resend: Resend

	constructor(private env: ConfigService) {
		this.resend = new Resend(this.env.get<string>('RESEND_API_KEY')!)
	}

	public async send({ from = 'Supalert <noreply@supalert.co>', ...options }: SendEmailOptions) {
		const { error } = await this.resend.emails.send({ from, ...options })
		return !error
	}
}