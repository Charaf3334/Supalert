import { Controller, Delete, Post, Req, Res, UploadedFile, UseInterceptors, UseGuards } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { memoryStorage } from 'multer'
import type { Request, Response } from 'express'
import { UploadService } from './upload.service'
import { AuthGuard } from '../../guards/auth.guard'

@Controller('upload')
export class UploadController {

	constructor(private uploader: UploadService) {}

	@Post('profile')
	@UseGuards(AuthGuard)
	@UseInterceptors(FileInterceptor('image', {
		storage: memoryStorage(),
		limits: { 
			fileSize: 5 * 1024 * 1024, files: 1 
		},
	}))
	public uploadProfileImage(@UploadedFile() file: Express.Multer.File, @Req() req: Request, @Res() res: Response) {
		return this.uploader.uploadProfileImage(file, req, res)
	}

	@Delete('profile')
	@UseGuards(AuthGuard)
	public deleteProfileImage(@Req() req: Request, @Res() res: Response) {
		return this.uploader.deleteProfileImage(req, res)
	}
}