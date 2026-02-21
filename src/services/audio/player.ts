import { useEffect, useSyncExternalStore } from 'react'
import { audioService } from '@/services/audio/service'
import { addAudioEventListener, getAudioState, subscribeAudioState } from '@/services/audio/store'
import {
	Capability,
	Event,
	RatingType,
	RepeatMode,
	type AudioEventPayload,
	type AudioTrack,
	type SetupPlayerOptions,
	type UpdatePlayerOptions,
} from '@/services/audio/types'

export type Track = AudioTrack

const TrackPlayer = {
	setupPlayer: (options?: SetupPlayerOptions) => audioService.setupPlayer(options),
	updateOptions: (options: UpdatePlayerOptions) => audioService.updateOptions(options),
	setVolume: (volume: number) => audioService.setVolume(volume),
	getVolume: () => audioService.getVolume(),
	setRepeatMode: (mode: RepeatMode) => audioService.setRepeatMode(mode),
	getRepeatMode: () => audioService.getRepeatMode(),
	reset: () => audioService.reset(),
	add: (tracks: Track | Track[]) => audioService.add(tracks),
	setQueue: (tracks: Track[]) => audioService.setQueue(tracks),
	getQueue: () => audioService.getQueue(),
	remove: (index: number) => audioService.remove(index),
	play: () => audioService.play(),
	pause: () => audioService.pause(),
	stop: () => audioService.stop(),
	seekTo: (seconds: number) => audioService.seekTo(seconds),
	skip: (index: number) => audioService.skip(index),
	skipToNext: () => audioService.skipToNext(),
	skipToPrevious: () => audioService.skipToPrevious(),
	getActiveTrackIndex: () => audioService.getActiveTrackIndex(),
	updateMetadataForTrack: (index: number, patch: Partial<Track>) =>
		audioService.updateMetadataForTrack(index, patch),
	addEventListener: (event: Event, callback: (payload: AudioEventPayload) => void) =>
		audioService.addEventListener(event, callback),
	registerPlaybackService: (serviceFactory: () => Promise<void> | void) =>
		audioService.registerPlaybackService(serviceFactory),
}

export default TrackPlayer
export { Capability, Event, RatingType, RepeatMode }

export const useAudioState = () =>
	useSyncExternalStore(subscribeAudioState, getAudioState, getAudioState)

export const useActiveTrack = () => {
	const state = useAudioState()

	if (state.activeIndex == null) return undefined
	return state.queue[state.activeIndex]
}

export const useIsPlaying = () => {
	const state = useAudioState()
	return { playing: state.status === 'playing' }
}

export const useProgress = (updateInterval = 250) => {
	void updateInterval
	const state = useAudioState()
	return state.progress
}

export const useTrackPlayerEvents = (
	events: Event[],
	handler: (event: AudioEventPayload) => void,
) => {
	useEffect(() => {
		const subscriptions = events.map((event) => addAudioEventListener(event, handler))

		return () => {
			subscriptions.forEach((subscription) => subscription.remove())
		}
	}, [events, handler])
}
