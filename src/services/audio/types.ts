export type AudioTrack = {
	id?: string | number
	url: string
	title?: string
	artist?: string
	artwork?: string
	rating?: number
	duration?: number
	[key: string]: unknown
}

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'stopped' | 'buffering' | 'error'

export type AudioProgress = {
	position: number
	duration: number
	buffered: number
}

export enum RepeatMode {
	Off = 0,
	Track = 1,
	Queue = 2,
}

export enum Capability {
	Play = 'play',
	Pause = 'pause',
	SkipToNext = 'skip-to-next',
	SkipToPrevious = 'skip-to-previous',
	Stop = 'stop',
}

export enum RatingType {
	Heart = 'heart',
}

export enum Event {
	PlaybackState = 'playback-state',
	PlaybackError = 'playback-error',
	PlaybackActiveTrackChanged = 'playback-active-track-changed',
	RemotePlay = 'remote-play',
	RemotePause = 'remote-pause',
	RemoteStop = 'remote-stop',
	RemoteNext = 'remote-next',
	RemotePrevious = 'remote-previous',
}

export type PlaybackStateEvent = {
	type: Event.PlaybackState
	state: PlaybackStatus
}

export type PlaybackErrorEvent = {
	type: Event.PlaybackError
	code?: string
	message: string
}

export type PlaybackActiveTrackChangedEvent = {
	type: Event.PlaybackActiveTrackChanged
	index?: number
	track?: AudioTrack
}

export type RemoteActionEvent = {
	type: Event.RemotePlay | Event.RemotePause | Event.RemoteStop | Event.RemoteNext | Event.RemotePrevious
}

export type AudioEventPayload =
	| PlaybackStateEvent
	| PlaybackErrorEvent
	| PlaybackActiveTrackChangedEvent
	| RemoteActionEvent

export type SetupPlayerOptions = {
	maxCacheSize?: number
}

export type UpdatePlayerOptions = {
	ratingType?: RatingType
	capabilities?: Capability[]
}
