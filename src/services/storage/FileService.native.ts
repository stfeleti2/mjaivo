import type { FileService } from '@/services/storage/FileService'
import * as FileSystem from 'expo-file-system'

const createCacheFilename = (url: string) => {
	const sanitizedUrl = url.replace(/[^a-zA-Z0-9]/g, '')
	return `mjaivo-${sanitizedUrl.slice(-32)}-${Date.now()}.mp3`
}

export class NativeFileService implements FileService {
	async downloadToCache(url: string) {
		const directory = FileSystem.cacheDirectory ?? FileSystem.documentDirectory
		if (!directory) {
			throw new Error('No writable directory available.')
		}

		const destination = `${directory}${createCacheFilename(url)}`
		const result = await FileSystem.downloadAsync(url, destination)
		return result.uri
	}

	async resolveUri(uri: string) {
		return uri
	}

	async clearCache() {
		const directory = FileSystem.cacheDirectory
		if (!directory) return

		const files = await FileSystem.readDirectoryAsync(directory)
		await Promise.all(
			files
				.filter((file) => file.startsWith('mjaivo-'))
				.map((file) => FileSystem.deleteAsync(`${directory}${file}`, { idempotent: true })),
		)
	}
}
