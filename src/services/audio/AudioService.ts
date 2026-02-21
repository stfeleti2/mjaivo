import type {
	AudioEventPayload,
	AudioTrack,
	RepeatMode,
	SetupPlayerOptions,
	UpdatePlayerOptions,
} from '@/services/audio/types'

export type EventSubscription = { remove: () => void }

export interface AudioService {
	setupPlayer(options?: SetupPlayerOptions): Promise<void>
	updateOptions(options: UpdatePlayerOptions): Promise<void>
	setVolume(volume: number): Promise<void>
	getVolume(): Promise<number>
	setRepeatMode(mode: RepeatMode): Promise<void>
	getRepeatMode(): Promise<RepeatMode>
	reset(): Promise<void>
	add(tracks: AudioTrack | AudioTrack[]): Promise<void>
	setQueue(tracks: AudioTrack[]): Promise<void>
	getQueue(): Promise<AudioTrack[]>
	remove(index: number): Promise<void>
	play(): Promise<void>
	pause(): Promise<void>
	stop(): Promise<void>
	seekTo(seconds: number): Promise<void>
	skip(index: number): Promise<void>
	skipToNext(): Promise<void>
	skipToPrevious(): Promise<void>
	getActiveTrackIndex(): Promise<number | undefined>
	updateMetadataForTrack(index: number, patch: Partial<AudioTrack>): Promise<void>
	addEventListener(event: AudioEventPayload['type'], callback: (event: AudioEventPayload) => void): EventSubscription
	registerPlaybackService(serviceFactory: () => Promise<void> | void): void
}
