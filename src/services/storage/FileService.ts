export interface FileService {
	downloadToCache(url: string): Promise<string>
	resolveUri(uri: string): Promise<string>
	clearCache(): Promise<void>
}
