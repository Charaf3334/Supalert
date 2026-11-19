import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, MaxLength, Min } from 'class-validator'
import { Transform } from 'class-transformer'

const trim = ({ value }: { value: unknown }) => typeof(value) === 'string' ? value.trim() : value

export class CreateServiceDto
{
	@Transform(trim)
	@IsString({ message: 'Name must be a string' })
	@IsNotEmpty({ message: 'Name is required' })
	@MaxLength(60, { message: 'Name must be at most 60 characters' })
	name: string

	@Transform(trim)
	@IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'Enter a valid URL starting with http:// or https://' })
	@MaxLength(2048, { message: 'URL is too long' })
	url: string

	@IsOptional()
	@IsInt({ message: 'Interval must be a whole number' })
	@Min(1, { message: 'Interval must be at least 1 minute' })
	@Max(1440, { message: 'Interval must be at most 1440 minutes' })
	interval_minutes?: number
}