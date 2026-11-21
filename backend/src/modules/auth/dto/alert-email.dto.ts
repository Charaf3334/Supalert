import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator'
import { Transform } from 'class-transformer'

const trim = ({ value }: { value: unknown }) => typeof(value) === 'string' ? value.trim() : value

export class AlertEmailDto
{
	@Transform(trim)
	@IsNotEmpty({ message: 'Email is required' })
	@IsEmail({}, { message: 'Enter a valid email address' })
	@MaxLength(254, { message: 'Email is too long' })
	email: string
}