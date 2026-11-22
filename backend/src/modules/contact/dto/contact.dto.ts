import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'

export class ContactDto {
	@IsEmail()
	email: string

	@IsString()
	@MinLength(1)
	@MaxLength(2000)
	message: string
}