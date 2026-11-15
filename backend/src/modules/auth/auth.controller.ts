import { Controller, Get, Post, Query, Req, Res, UseGuards, Delete } from '@nestjs/common'
import { AuthService } from './auth.service'
import type { Request, Response } from 'express'
import { AuthGuard } from '../../guards/auth.guard'

@Controller('auth')
export class AuthController {

	constructor(private authService: AuthService) {}

	@Get('google')
	public google(@Req() req: Request, @Res() res: Response) {
		return this.authService.google(req, res)
	}

	@Get('google/callback')
	public googleCallback(@Req() req: Request, @Res() res: Response) {
		return this.authService.googleCallback(req, res)
	}

	@Get('github')
	public github(@Req() req: Request, @Res() res: Response) {
		return this.authService.github(req, res)
	}

	@Get('github/callback')
	public githubCallback(@Req() req: Request, @Res() res: Response) {
		return this.authService.githubCallback(req, res)
	}

	@Post('logout')
	@UseGuards(AuthGuard)
	public logout(@Req() req: Request, @Res() res: Response) {
		return this.authService.logout(req, res)
	}

	@Get('me')
	@UseGuards(AuthGuard)
	public me(@Req() req: Request, @Res() res: Response) {
		return this.authService.me(req, res)
	}

	@Delete('delete-account')
	@UseGuards(AuthGuard)
	public deleteAccount(@Req() req: Request, @Res() res: Response) {
		return this.authService.deleteAccount(req, res)
	}
}