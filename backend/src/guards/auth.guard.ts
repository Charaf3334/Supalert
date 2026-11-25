import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'
import * as jwt from 'jsonwebtoken'
import { BlacklisterService } from '../cache/blacklister.service'

@Injectable()
export class AuthGuard implements CanActivate {

    private JWT_SECRET: string

    constructor(private env: ConfigService, private blacklister: BlacklisterService) {
        this.JWT_SECRET = this.env.get<string>('JWT_SECRET')!
    }

    public async canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest<Request>()
        const token = req.cookies?.access_token
        if (!token)
            throw new UnauthorizedException("No token provided")
        if (this.blacklister.has(token))
		    throw new UnauthorizedException('Token has been revoked')
        try
        {
            const decoded = jwt.verify(token, this.JWT_SECRET)
            req.user = decoded
            req.token = token
            return true
        }
        catch
        {
            throw new UnauthorizedException('Invalid or expired token')
        }
    } 
}