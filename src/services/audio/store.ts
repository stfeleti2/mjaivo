import { RepeatMode, type AudioEventPayload, type AudioProgress, type AudioTrack, type Event, type PlaybackStatus } from '@/services/audio/types'

export type AudioStoreState = {
	queue: AudioTrack[]
	activeIndex: number | null
	volume: number
	repeatMode: RepeatMode
	status: PlaybackStatus
	progress: AudioProgress
}

let audioState: AudioStoreState = {
	queue: [],
	activeIndex: null,
	volume: 0.3,
	repeatMode: RepeatMode.Off,
	status: 'idle',
	progress: {
		position: 0,
		duration: 0,
		buffered: 0,
	},
}

const stateListeners = new Set<() => void>()

export const getAudioState = (): AudioStoreState => audioState

export const setAudioState = (
	update: Partial<AudioStoreState> | ((current: AudioStoreState) => Partial<AudioStoreState>),
) => {
	const patch = typeof update === 'function' ? update(audioState) : update
	audioState = { ...audioState, ...patch }
	stateListeners.forEach((listener) => listener())
}

export const subscribeAudioState = (listener: () => void) => {
	stateListeners.add(listener)

	return () => {
		stateListeners.delete(listener)
	}
}

const eventListeners = new Map<Event, Set<(payload: AudioEventPayload) => void>>()

const getEventListeners = (event: Event) => {
	const listeners = eventListeners.get(event)

	if (listeners) return listeners

	const nextListeners = new Set<(payload: AudioEventPayload) => void>()
	eventListeners.set(event, nextListeners)
	return nextListeners
}

export const emitAudioEvent = (payload: AudioEventPayload) => {
	getEventListeners(payload.type).forEach((listener) => {
		listener(payload)
	})
}

export const addAudioEventListener = (
	event: Event,
	listener: (payload: AudioEventPayload) => void,
) => {
	const listeners = getEventListeners(event)
	listeners.add(listener)

	return {
		remove: () => {
			listeners.delete(listener)
		},
	}
}
