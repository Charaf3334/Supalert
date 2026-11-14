import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import type { Request, Response } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { ConfigService } from '@nestjs/config'
import { randomBytes } from 'crypto'
import * as jwt from 'jsonwebtoken'
import { BlacklisterService } from '../../cache/blacklister.service'

@Injectable()
export class AuthService {

	private googleClient: OAuth2Client
	private jwtSecret: string
	private jwtExpiring: string

	constructor(private prisma: PrismaService, private env: ConfigService, private blacklister: BlacklisterService) {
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

	public google(req: Request, res: Response) {
		const state = randomBytes(32).toString('hex')
		res.cookie('google_oauth_state', state, {
			httpOnly: true,
			secure: this.env.get<string>('ENV') === 'production',
			sameSite: 'lax',
			maxAge: 10 * 60 * 1000,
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
		res.clearCookie('google_oauth_state')
		if (error || !code || !state || !savedState || state !== savedState)
			return res.status(400).json({success: false, message: 'Invalid google login request'})
		try
		{
			const { tokens } = await this.googleClient.getToken(code)
			const ticket = await this.googleClient.verifyIdToken({
				idToken: tokens.id_token!,
				audience: process.env.GOOGLE_CLIENT_ID,
			})
			const payload = ticket.getPayload()
			if (!payload || !payload.email || !payload.email_verified)
				return res.status(401).json({success: false, message: 'Google email is not verified'})
			const { email, given_name, family_name, picture } = payload
			const firstName = given_name ?? email.split('@')[0]
			const lastName = family_name ?? ''
			const user = await this.prisma.users.upsert({
				where: { email },
				update: {},
				create: {
					email,
					firstname: firstName,
					lastname: lastName,
					avatar_url: picture ?? null, // picture should first be uploaded into my uploader then save that link here
					provider: 'GOOGLE',
					role: 'USER',
				},
			})
			const accessToken = this.generateAccessToken({ id: user.id, role: user.role })
			res.cookie('access_token', accessToken, {
				httpOnly: true,
				secure: this.env.get<string>('ENV') === 'production',
				sameSite: 'lax',
				maxAge: 7 * 24 * 60 * 60 * 1000,
			})
			return res.status(200).json({success: true})
			// return res.redirect(this.env.get<string>('FRONTEND_URL')!)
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
		res.clearCookie('github_oauth_state')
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
			const user = await this.prisma.users.upsert({
				where: { email },
				update: {},
				create: {
					email,
					firstname: firstName,
					lastname: lastName,
					avatar_url: githubUser.avatar_url ?? null, // picture should first be uploaded into my uploader then save that link here
					provider: 'GITHUB',
					role: 'USER',
				},
			})
			const accessToken = this.generateAccessToken({id: user.id, role: user.role})
			res.cookie('access_token', accessToken, {
				httpOnly: true,
				secure: this.env.get<string>('ENV') === 'production',
				sameSite: 'lax',
				maxAge: 7 * 24 * 60 * 60 * 1000,
			})
			return res.status(200).json({success: true})
			// return res.redirect(this.env.get<string>('FRONTEND_URL')!)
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
		res.clearCookie('access_token')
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
}
