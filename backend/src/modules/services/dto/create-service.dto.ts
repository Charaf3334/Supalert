import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, MaxLength, Min, Validate, ValidatorConstraint } from 'class-validator'
import type { ValidatorConstraintInterface } from 'class-validator'
import { Transform } from 'class-transformer'
import { isBlockedUrl } from '../../../utils/blocked_url'

const trim = ({ value }: { value: unknown }) => typeof(value) === 'string' ? value.trim() : value

@ValidatorConstraint({ name: 'isPublicUrl', async: true })
class IsPublicUrl implements ValidatorConstraintInterface
{
	async validate(value: unknown) {
		return typeof(value) === 'string' && !(await isBlockedUrl(value))
	}
}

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
	@Validate(IsPublicUrl, { message: 'This URL points to a private or internal address' })
	url: string

	@IsOptional()
	@IsInt({ message: 'Interval must be a whole number' })
	@Min(1, { message: 'Interval must be at least 1 minute' })
	@Max(1440, { message: 'Interval must be at most 1440 minutes' })
	interval_minutes?: number
}