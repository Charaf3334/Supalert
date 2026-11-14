import { Injectable, OnModuleDestroy } from '@nestjs/common'

@Injectable()
export class BlacklisterService implements OnModuleDestroy {
    
    private blacklist = new Map<string, number>()
	private cleanupInterval = setInterval(() => this.cleanup(), 60 * 60 * 1000)

    public onModuleDestroy() {
		clearInterval(this.cleanupInterval)
	}

    public add(token: string, exp: number) {
		this.blacklist.set(token, exp)
	}

    public has(token: string) {
		return this.blacklist.has(token)
	}

    private cleanup() {
		const now = Math.floor(Date.now() / 1000)
		for (const [token, exp] of this.blacklist)
        {
			if (exp <= now)
				this.blacklist.delete(token)
        }
	}

}
