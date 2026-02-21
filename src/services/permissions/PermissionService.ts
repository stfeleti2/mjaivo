export type PermissionResult = {
	granted: boolean
	reason?: string
}

export interface PermissionService {
	requestExternalAudioAccess(): Promise<PermissionResult>
}
