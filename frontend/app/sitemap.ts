import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: siteUrl, changeFrequency: "monthly", priority: 1 },
		{ url: `${siteUrl}/features`, changeFrequency: "monthly", priority: 0.8 },
		{ url: `${siteUrl}/docs`, changeFrequency: "monthly", priority: 0.8 },
		{ url: `${siteUrl}/register`, changeFrequency: "yearly", priority: 0.5 },
		{ url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
		{ url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
	]
}