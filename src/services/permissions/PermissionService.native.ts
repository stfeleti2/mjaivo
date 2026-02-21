import type {
	PermissionResult,
	PermissionService,
} from '@/services/permissions/PermissionService'
import { PermissionsAndroid, Platform } from 'react-native'

export class NativePermissionService implements PermissionService {
	async requestExternalAudioAccess(): Promise<PermissionResult> {
		if (Platform.OS !== 'android') {
			return { granted: true }
		}

		const apiLevel = typeof Platform.Version === 'number' ? Platform.Version : 0
		const permission =
			apiLevel >= 33
				? PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO
				: PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE

		if (!permission) {
			return {
				granted: false,
				reason: 'No Android media permission constant available for this API level.',
			}
		}

		const result = await PermissionsAndroid.request(permission)
		return {
			granted: result === PermissionsAndroid.RESULTS.GRANTED,
			reason: result,
		}
	}
}
