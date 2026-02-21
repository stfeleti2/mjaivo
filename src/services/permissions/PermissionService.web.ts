import type {
	PermissionResult,
	PermissionService,
} from '@/services/permissions/PermissionService'

export class WebPermissionService implements PermissionService {
	async requestExternalAudioAccess(): Promise<PermissionResult> {
		return {
			granted: true,
			reason: 'Web playback uses browser-managed permissions.',
		}
	}
}
