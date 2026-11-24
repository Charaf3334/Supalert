import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import type { Request, Response } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { ConfigService } from '@nestjs/config'
import { randomBytes } from 'crypto'
import * as jwt from 'jsonwebtoken'
import { BlacklisterService } from '../../cache/blacklister.service'
import { UploadService } from '../upload/upload.service' 
import { AlertEmailDto } from './dto/alert-email.dto'

@Injectable()
export class AuthService {

	private googleClient: OAuth2Client
	private jwtSecret: string
	private jwtExpiring: string

	constructor(private prisma: PrismaService, private env: ConfigService, private blacklister: BlacklisterService, private uploader: UploadService,) {
		this.googleClient = new OAuth2Client(
			this.env.get<string>('GOOGLE_CLIENT_ID'),
			this.env.get<string>('GOOGLE_CLIENT_SECRET'),
			this.env.get<string>('GOOGLE_CALLBACK_URL'),
		)
		this.jwtSecret = this.env.get<string>('JWT_SECRET')!
		this.jwtExpiring = this.env.get<string>('JWT_EXPIRING')!
	}

	private generateAccessToken(payload: Record<string, string>) {
		return jwt.sign(payload, this.jwtSecret, {expiresIn: this.jwtExpiring as any})
	}

	private async findOrCreateUser(data: { email: string, firstname: string, lastname: string, pictureUrl?: string | null, provider: 'GOOGLE' | 'GITHUB'}) {
		const existing = await this.prisma.users.findUnique({ 
			where: { 
				email: data.email 
			} 
		})
		if (existing)
			return existing
		const avatar_url = data.pictureUrl ? await this.uploader.importFromUrl(data.pictureUrl) : null
		return this.prisma.users.create({
			data: {
				email: data.email,
				firstname: data.firstname,
				lastname: data.lastname,
				avatar_url,
				provider: data.provider,
				role: 'USER',
				alert_email: data.email,
			},
		})
	}

	public google(req: Request, res: Response) {
		const state = randomBytes(32).toString('hex')
		res.cookie('google_oauth_state', state, {
			httpOnly: true,
			secure: this.env.get<string>('ENV') === 'production',
			sameSite: 'lax',
			maxAge: 10 * 60 * 1000,
			domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined,
		})
		const url = this.googleClient.generateAuthUrl({
			scope: ['openid', 'email', 'profile'],
			state
		})
		res.redirect(url)
	}

	public async googleCallback(req: Request, res: Response) {
		const { code, state, error } = req.query as Record<string, string | undefined>
		const savedState = req.cookies?.google_oauth_state
		res.clearCookie('google_oauth_state', { domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined })
		if (error || !code || !state || !savedState || state !== savedState)
			return res.status(400).json({success: false, message: 'Invalid google login request'})
		try
		{
			const { tokens } = await this.googleClient.getToken(code)
			const ticket = await this.googleClient.verifyIdToken({
				idToken: tokens.id_token!,
				audience: this.env.get<string>('GOOGLE_CLIENT_ID')
			})
			const payload = ticket.getPayload()
			if (!payload || !payload.email || !payload.email_verified)
				return res.status(401).json({success: false, message: 'Google email is not verified'})
			const { email, given_name, family_name, picture } = payload
			const firstName = given_name ?? email.split('@')[0]
			const lastName = family_name ?? ''
			const user = await this.findOrCreateUser({
				email,
				firstname: firstName,
				lastname: lastName,
				pictureUrl: picture?.replace(/=s\d+(-c)?$/, '=s512-c'),
				provider: 'GOOGLE',
			})
			const accessToken = this.generateAccessToken({ id: user.id, role: user.role })
			res.cookie('access_token', accessToken, {
				httpOnly: true,
				secure: this.env.get<string>('ENV') === 'production',
				sameSite: 'lax',
				maxAge: 7 * 24 * 60 * 60 * 1000,
				domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined,
			})
			return res.redirect(this.env.get<string>('FRONTEND_URL')!)
		}
		catch
		{
			return res.status(500).json({success: false, message: 'An error occurred while trying to login using google'})
		}
	}

	public github(req: Request, res: Response) {
		const state = randomBytes(32).toString('hex')
		res.cookie('github_oauth_state', state, {
			httpOnly: true,
			secure: this.env.get<string>('ENV') === 'production',
			sameSite: 'lax',
			maxAge: 10 * 60 * 1000,
			domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined,
		})
		const params = new URLSearchParams({
			client_id: this.env.get<string>('GITHUB_CLIENT_ID')!,
			redirect_uri: this.env.get<string>('GITHUB_CALLBACK_URL')!,
			scope: 'read:user user:email',
			state,
		})
		res.redirect(`https://github.com/login/oauth/authorize?${params}`)
	}

	public async githubCallback(req: Request, res: Response) {
		const { code, state, error } = req.query as Record<string, string | undefined>
		const savedState = req.cookies?.github_oauth_state
		res.clearCookie('github_oauth_state', { domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined })
		if (error || !code || !state || !savedState || state !== savedState)
			return res.status(400).json({success: false, message: 'Invalid github login request'})
		try
		{
			const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
				method: 'POST',
				headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
				body: JSON.stringify({
					client_id: this.env.get<string>('GITHUB_CLIENT_ID'),
					client_secret: this.env.get<string>('GITHUB_CLIENT_SECRET'),
					redirect_uri: this.env.get<string>('GITHUB_CALLBACK_URL'),
					code,
				}),
			})
			const { access_token } = await tokenRes.json()
			if (!access_token)
				return res.status(401).json({success: false, message: 'Github authentication failed'})
			const headers = {
				'Authorization': `Bearer ${access_token}`,
				'Accept': 'application/vnd.github+json',
				'User-Agent': 'Supalert',
			}
			const [userRes, emailsRes] = await Promise.all([
				fetch('https://api.github.com/user', { headers }),
				fetch('https://api.github.com/user/emails', { headers }),
			])
			const githubUser = await userRes.json()
			const emails = await emailsRes.json() as { email: string, primary: boolean, verified: boolean }[]
			const email = emails.find(e => e.primary && e.verified)?.email
			if (!email)
				return res.status(401).json({success: false, message: 'Github email is not verified'})
			const [firstName, ...rest] = (githubUser.name ?? githubUser.login).split(' ')
			const lastName = rest.join(' ')
			const user = await this.findOrCreateUser({
				email,
				firstname: firstName,
				lastname: lastName,
				pictureUrl: githubUser.avatar_url,
				provider: 'GITHUB',
			})
			const accessToken = this.generateAccessToken({id: user.id, role: user.role})
			res.cookie('access_token', accessToken, {
				httpOnly: true,
				secure: this.env.get<string>('ENV') === 'production',
				sameSite: 'lax',
				maxAge: 7 * 24 * 60 * 60 * 1000,
				domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined,
			})
			return res.redirect(this.env.get<string>('FRONTEND_URL')!)
		}
		catch
		{
			return res.status(500).json({success: false, message: 'An error occurred while trying to login using github'})
		}
	}

	public logout(req: Request, res: Response) {
		const token = req.cookies?.access_token
		const payload = req.user
		if (token && payload?.exp)
			this.blacklister.add(token, payload.exp)
		res.clearCookie('access_token', { domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined })
		return res.status(200).json({success: true, message: 'Logged out succesfully'})
	}

	public async me(req: Request, res: Response) {
		try
		{
			const user = await this.prisma.users.findUnique({
				where: {
					id: req.user.id
				},
				select: {
					id: true,
					role: true,
					firstname: true,
					lastname: true,
					avatar_url: true,
					email: true,
					alert_email: true
				}
			})
			if (!user)
				return res.status(404).json({success: false, message: 'User not found'})
			return res.status(200).json({success: true, user})
		}
		catch
		{
			return res.status(500).json({success: false, message: 'An error occurred while trying to fetch your own information'})
		}
	}

	public async deleteAccount(req: Request, res: Response) {
		if (req.user.role === 'ADMIN')
			return res.status(403).json({success: false, message: 'Not allowed to remove an admin account'})
		try
		{
			const user = await this.prisma.users.findUnique({
				where: { id: req.user.id },
				select: { avatar_url: true },
			})
			if (!user)
				return res.status(404).json({success: false, message: 'User not found'})
			await this.prisma.users.delete({ where: { id: req.user.id } })
			await this.uploader.removeByUrl(user.avatar_url)
			const token = req.token
			if (token && req.user.exp)
				this.blacklister.add(token, req.user.exp)
			res.clearCookie('access_token', { domain: this.env.get<string>('ENV') === 'production' ? '.supalert.co' : undefined })
			return res.status(200).json({success: true, message: 'Account deleted successfully'})
		}
		catch
		{
			return res.status(500).json({success: false, message: 'An error occurred while trying to delete your account'})
		}
	}

	public async setAlertEmail(req: Request, res: Response, body: AlertEmailDto) {
		if (req.user.role === 'ADMIN')
			return res.status(403).json({success: false, message: 'Not allowed to remove an admin account'})
		try
		{
			const { email } = body
			const user = await this.prisma.users.findUnique({
				where: {
					id: req.user.id
				}
			})
			if (!user)
				return res.status(404).json({success: false, message: 'User not found'})
			await this.prisma.users.update({
				where: {
					id: req.user.id
				},
				data: {
					alert_email: email
				}
			})
			return res.status(200).json({success: true, message: 'New alerting email is set successfully'})
		}
		catch
		{
			return res.status(500).json({success: false, message: 'An error occurred while trying to update your alert email'})
		}
	}
}
