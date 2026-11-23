import { Injectable } from '@nestjs/common'
import type { Request, Response } from 'express'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { ConfigService } from '@nestjs/config'
import { extname } from 'path'
import { randomUUID } from 'crypto'
import sharp from 'sharp'
import { PrismaService } from '../../prisma/prisma.service'
import { Multer } from 'multer'

sharp.cache(false)
sharp.concurrency(1)

@Injectable()
export class UploadService {

	private supabase: SupabaseClient
	private bucketName = 'images'
	private publicPrefix: string
	private supabasePrefix: string
	private queue: Promise<unknown> = Promise.resolve()

	constructor(private env: ConfigService, private prisma: PrismaService) {
		this.supabase = createClient(
			this.env.get<string>('SUPABASE_URL')!,
			this.env.get<string>('SUPABASE_SERVICE_ROLE_KEY')!
		)
		this.supabasePrefix = this.supabase.storage.from(this.bucketName).getPublicUrl('').data.publicUrl
		this.publicPrefix = this.env.get<string>('IMAGES_CDN_URL')!
	}

	private enqueue<T>(task: () => Promise<T>): Promise<T>
	{
		const run = this.queue.then(task, task)
		this.queue = run.catch(() => undefined)
		return run
	}

	private validateMagicBytes(buffer: Buffer, mimetype: string) {
		if (!buffer || buffer.length < 4)
			return false
		if (mimetype === 'image/jpeg')
			return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
		if (mimetype === 'image/png')
			return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
		if (mimetype === 'image/webp')
			return buffer.length >= 12 && buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP'
		return false
	}

	private checkExtension(filename: string) {
		if (!filename)
			return false
		return ['.png', '.jpeg', '.jpg', '.webp'].includes(extname(filename).toLowerCase())
	}

	private storeImage(input: Buffer) {
		return this.enqueue(async () => {
			const image = sharp(input, { limitInputPixels: 16_000_000, sequentialRead: true })
			const meta = await image.metadata()
			let buffer = input
			if (meta.format !== 'webp' || meta.width !== 512 || meta.height !== 512 || (meta.orientation ?? 1) > 1)
			{
				buffer = await image
					.rotate()
					.resize({ width: 512, height: 512, fit: 'cover', position: 'centre', withoutEnlargement: true })
					.webp({ quality: 80, effort: 2 })
					.toBuffer()
			}
			const filename = `${randomUUID()}.webp`
			const { error } = await this.supabase.storage.from(this.bucketName).upload(filename, buffer, { contentType: 'image/webp', cacheControl: '31536000' })
			if (error)
				throw error
			return `${this.publicPrefix}${filename}`
		})
	}

	public async removeByUrl(url: string | null | undefined) {
		if (!url)
			return
		const prefix = [this.publicPrefix, this.supabasePrefix].find(p => url.startsWith(p))
		if (!prefix)
			return
		const filename = url.slice(prefix.length)
		await this.supabase.storage.from(this.bucketName).remove([filename])
	}

	public async importFromUrl(url: string) {
		try 
        {
			if (new URL(url).protocol !== 'https:')
				return null
			const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
			if (!response.ok)
				return null
			if (Number(response.headers.get('content-length') ?? 0) > 5 * 1024 * 1024)
				return null
			const buffer = Buffer.from(await response.arrayBuffer())
			if (buffer.length > 5 * 1024 * 1024)
				return null
			return await this.storeImage(buffer)
		}
		catch (error)
		{
			return null
		}
	}

	public async uploadProfileImage(file: Express.Multer.File, req: Request, res: Response) {
		try
		{
			const userId = req.user.id
			if (!file)
				return res.status(400).json({ success: false, message: 'No file is being uploaded' })
			if (file.size > 5 * 1024 * 1024)
				return res.status(400).json({ success: false, message: 'The max allowed size for an image is 5MB' })
			if (!this.checkExtension(file.originalname) || !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) || !this.validateMagicBytes(file.buffer, file.mimetype))
				return res.status(400).json({ success: false, message: 'The uploaded file is not a valid image' })
			const user = await this.prisma.users.findUnique({ where: { id: userId }, select: { avatar_url: true } })
			if (!user)
				return res.status(404).json({ success: false, message: 'This user does not exist' })
			const url = await this.storeImage(file.buffer)
			await this.prisma.users.update({ where: { id: userId }, data: { avatar_url: url } })
			await this.removeByUrl(user.avatar_url).catch(() => undefined)
			return res.status(201).json({ success: true, message: 'The profile image has been updated successfully', avatar_url: url })
		}
		catch
		{
			return res.status(500).json({ success: false, message: 'An error occurred while trying to upload the image' })
		}
	}

	public async deleteProfileImage(req: Request, res: Response) {
		try
		{
			const userId = req.user.id
			const user = await this.prisma.users.findUnique({ 
                where: { id: userId }, 
                select: { 
                    avatar_url: true 
                } 
            })
			if (!user)
				return res.status(404).json({ success: false, message: 'This user does not exist' })
			if (!user.avatar_url)
				return res.status(400).json({ success: false, message: "You don't have any profile picture to delete" })
			await this.prisma.users.update({ where: { id: userId }, data: { avatar_url: null } })
			await this.removeByUrl(user.avatar_url).catch(() => undefined)
			return res.status(200).json({ success: true, message: 'The profile image has been deleted successfully' })
		}
		catch
		{
			return res.status(500).json({ success: false, message: 'An error occurred while trying to delete the image' })
		}
	}
}