import { lookup } from 'node:dns/promises'
import { BlockList } from 'node:net'

const blocked = new BlockList()

blocked.addSubnet('0.0.0.0', 8, 'ipv4')
blocked.addSubnet('10.0.0.0', 8, 'ipv4')
blocked.addSubnet('100.64.0.0', 10, 'ipv4')
blocked.addSubnet('127.0.0.0', 8, 'ipv4')
blocked.addSubnet('169.254.0.0', 16, 'ipv4')
blocked.addSubnet('172.16.0.0', 12, 'ipv4')
blocked.addSubnet('192.168.0.0', 16, 'ipv4')
blocked.addAddress('::', 'ipv6')
blocked.addAddress('::1', 'ipv6')
blocked.addSubnet('fc00::', 7, 'ipv6')
blocked.addSubnet('fe80::', 10, 'ipv6')

export async function isBlockedUrl(url: string) {
    try
    {
        const host = new URL(url).hostname.replace(/^\[|\]$/g, '')
        const addresses = await lookup(host, { 
            all: true 
        })
        for (const address of addresses)
        {
            if (blocked.check(address.address, address.family === 4 ? 'ipv4' : 'ipv6'))
                return true
        }
        return false
    }
    catch
    {
        return false
    }
}