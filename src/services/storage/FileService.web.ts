import type { FileService } from '@/services/storage/FileService'

export class WebFileService implements FileService {
	async downloadToCache(url: string) {
		// Browser playback uses remote URLs directly.
		return url
	}

	async resolveUri(uri: string) {
		return uri
	}

	async clearCache() {
		// Browser cache is managed by the user agent.
	}
}
