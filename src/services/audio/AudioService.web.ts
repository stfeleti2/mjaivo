import type { AudioService } from '@/services/audio/AudioService'
import { addAudioEventListener, emitAudioEvent, getAudioState, setAudioState } from '@/services/audio/store'
import { Event, RepeatMode, type AudioEventPayload, type AudioTrack, type PlaybackStatus, type SetupPlayerOptions, type UpdatePlayerOptions } from '@/services/audio/types'

export class WebAudioService implements AudioService {
	private audioElement: HTMLAudioElement | null = null
	private isSetup = false
	private playbackServiceFactory: (() => Promise<void> | void) | null = null

	async setupPlayer(options?: SetupPlayerOptions) {
		void options
		if (this.isSetup) return

		this.isSetup = true
		this.ensureAudioElement()

		if (this.playbackServiceFactory) {
			await this.playbackServiceFactory()
		}
	}

	async updateOptions(options: UpdatePlayerOptions) {
		void options
		// Browser media controls are managed by the host platform.
	}

	async setVolume(volume: number) {
		const nextVolume = Math.min(1, Math.max(0, volume))
		setAudioState({ volume: nextVolume })

		const audio = this.ensureAudioElement()
		audio.volume = nextVolume
	}

	async getVolume() {
		return getAudioState().volume
	}

	async setRepeatMode(mode: RepeatMode) {
		setAudioState({ repeatMode: mode })
	}

	async getRepeatMode() {
		return getAudioState().repeatMode
	}

	async reset() {
		const audio = this.ensureAudioElement()
		audio.pause()
		audio.removeAttribute('src')
		audio.load()

		setAudioState({
			queue: [],
			activeIndex: null,
			status: 'idle',
			progress: {
				position: 0,
				duration: 0,
				buffered: 0,
			},
		})
	}

	async add(tracks: AudioTrack | AudioTrack[]) {
		const tracksToAdd = Array.isArray(tracks) ? tracks : [tracks]
		const queue = [...getAudioState().queue, ...tracksToAdd]
		setAudioState({ queue })

		if (getAudioState().activeIndex == null && queue.length > 0) {
			await this.loadTrackAtIndex(0, false)
		}
	}

	async setQueue(tracks: AudioTrack[]) {
		setAudioState({
			queue: tracks,
			activeIndex: null,
			progress: {
				position: 0,
				duration: 0,
				buffered: 0,
			},
			status: tracks.length ? 'paused' : 'idle',
		})

		if (tracks.length > 0) {
			await this.loadTrackAtIndex(0, false)
		} else {
			const audio = this.ensureAudioElement()
			audio.pause()
			audio.removeAttribute('src')
			audio.load()
		}
	}

	async getQueue() {
		return getAudioState().queue
	}

	async remove(index: number) {
		const state = getAudioState()
		if (index < 0 || index >= state.queue.length) return

		const nextQueue = state.queue.filter((_, currentIndex) => currentIndex !== index)

		if (state.activeIndex == null) {
			setAudioState({ queue: nextQueue })
			return
		}

		if (index === state.activeIndex) {
			if (nextQueue.length === 0) {
				await this.reset()
				return
			}

			const nextIndex = Math.min(index, nextQueue.length - 1)
			setAudioState({ queue: nextQueue, activeIndex: nextIndex })
			await this.loadTrackAtIndex(nextIndex, false)
			return
		}

		const nextActiveIndex = state.activeIndex > index ? state.activeIndex - 1 : state.activeIndex
		setAudioState({ queue: nextQueue, activeIndex: nextActiveIndex })
	}

	async play() {
		await this.setupPlayer()
		const state = getAudioState()

		if (!state.queue.length) return

		if (state.activeIndex == null) {
			await this.loadTrackAtIndex(0, true)
			return
		}

		const audio = this.ensureAudioElement()

		try {
			await audio.play()
		} catch (error) {
			emitAudioEvent({
				type: Event.PlaybackError,
				message: error instanceof Error ? error.message : 'Unable to start playback in browser',
			})
			this.updatePlaybackState('error')
			return
		}

		this.updatePlaybackState('playing')
	}

	async pause() {
		const audio = this.ensureAudioElement()
		audio.pause()
		this.updatePlaybackState('paused')
	}

	async stop() {
		const audio = this.ensureAudioElement()
		audio.pause()
		audio.currentTime = 0

		setAudioState((state) => ({
			progress: {
				...state.progress,
				position: 0,
			},
		}))
		this.updatePlaybackState('stopped')
	}

	async seekTo(seconds: number) {
		const audio = this.ensureAudioElement()
		audio.currentTime = Math.max(0, seconds)
	}

	async skip(index: number) {
		await this.loadTrackAtIndex(index, true)
	}

	async skipToNext() {
		const { activeIndex, queue, repeatMode } = getAudioState()
		if (!queue.length) return

		const currentIndex = activeIndex ?? 0
		const nextIndex = currentIndex + 1

		if (nextIndex < queue.length) {
			await this.loadTrackAtIndex(nextIndex, true)
			return
		}

		if (repeatMode === RepeatMode.Queue) {
			await this.loadTrackAtIndex(0, true)
		}
	}

	async skipToPrevious() {
		const { activeIndex, queue, repeatMode } = getAudioState()
		if (!queue.length) return

		const currentIndex = activeIndex ?? 0
		const previousIndex = currentIndex - 1

		if (previousIndex >= 0) {
			await this.loadTrackAtIndex(previousIndex, true)
			return
		}

		if (repeatMode === RepeatMode.Queue) {
			await this.loadTrackAtIndex(queue.length - 1, true)
		}
	}

	async getActiveTrackIndex() {
		const activeIndex = getAudioState().activeIndex
		return activeIndex == null ? undefined : activeIndex
	}

	async updateMetadataForTrack(index: number, patch: Partial<AudioTrack>) {
		const state = getAudioState()
		if (index < 0 || index >= state.queue.length) return

		const nextQueue = state.queue.map((track, currentIndex) =>
			currentIndex === index ? { ...track, ...patch } : track,
		)

		setAudioState({ queue: nextQueue })

		if (state.activeIndex === index) {
			this.emitActiveTrackChanged(index)
		}
	}

	addEventListener(event: AudioEventPayload['type'], callback: (event: AudioEventPayload) => void) {
		return addAudioEventListener(event, callback)
	}

	registerPlaybackService(serviceFactory: () => Promise<void> | void) {
		this.playbackServiceFactory = serviceFactory
	}

	private ensureAudioElement() {
		if (this.audioElement) return this.audioElement

		const audio = new Audio()
		audio.preload = 'metadata'
		audio.volume = getAudioState().volume
		audio.addEventListener('timeupdate', this.handleTimeUpdate)
		audio.addEventListener('loadedmetadata', this.handleMetadataLoaded)
		audio.addEventListener('waiting', this.handleBuffering)
		audio.addEventListener('playing', this.handlePlaying)
		audio.addEventListener('pause', this.handlePause)
		audio.addEventListener('ended', this.handleEnded)
		audio.addEventListener('error', this.handleError)

		this.audioElement = audio
		return audio
	}

	private async loadTrackAtIndex(index: number, shouldPlay: boolean) {
		await this.setupPlayer()

		const queue = getAudioState().queue
		const track = queue[index]
		if (!track) return

		const audio = this.ensureAudioElement()
		audio.pause()
		audio.src = String(track.url)
		audio.currentTime = 0
		audio.load()

		setAudioState({
			activeIndex: index,
			status: shouldPlay ? 'playing' : 'paused',
			progress: {
				position: 0,
				duration: Number.isFinite(track.duration) ? Number(track.duration) : 0,
				buffered: 0,
			},
		})

		this.emitActiveTrackChanged(index)

		if (shouldPlay) {
			await this.play()
		} else {
			this.updatePlaybackState('paused')
		}
	}

	private handleTimeUpdate = () => {
		if (!this.audioElement) return

		const buffered = this.audioElement.buffered.length
			? this.audioElement.buffered.end(this.audioElement.buffered.length - 1)
			: 0

		setAudioState({
			progress: {
				position: Number.isFinite(this.audioElement.currentTime) ? this.audioElement.currentTime : 0,
				duration: Number.isFinite(this.audioElement.duration) ? this.audioElement.duration : 0,
				buffered: Number.isFinite(buffered) ? buffered : 0,
			},
		})
	}

	private handleMetadataLoaded = () => {
		if (!this.audioElement) return

		setAudioState((state) => ({
			progress: {
				...state.progress,
				duration: Number.isFinite(this.audioElement?.duration)
					? Number(this.audioElement?.duration)
					: state.progress.duration,
			},
		}))
	}

	private handleBuffering = () => {
		this.updatePlaybackState('buffering')
	}

	private handlePlaying = () => {
		this.updatePlaybackState('playing')
	}

	private handlePause = () => {
		if (getAudioState().status !== 'stopped') {
			this.updatePlaybackState('paused')
		}
	}

	private handleError = () => {
		emitAudioEvent({
			type: Event.PlaybackError,
			message: 'Browser audio playback failed.',
		})
		this.updatePlaybackState('error')
	}

	private handleEnded = () => {
		void this.handleTrackFinished()
	}

	private updatePlaybackState(state: PlaybackStatus) {
		setAudioState({ status: state })
		emitAudioEvent({
			type: Event.PlaybackState,
			state,
		})
	}

	private emitActiveTrackChanged(index: number) {
		emitAudioEvent({
			type: Event.PlaybackActiveTrackChanged,
			index,
			track: getAudioState().queue[index],
		})
	}

	private async handleTrackFinished() {
		const state = getAudioState()
		const activeIndex = state.activeIndex

		if (activeIndex == null) {
			this.updatePlaybackState('stopped')
			return
		}

		if (state.repeatMode === RepeatMode.Track) {
			await this.loadTrackAtIndex(activeIndex, true)
			return
		}

		const nextIndex = activeIndex + 1
		if (nextIndex < state.queue.length) {
			await this.loadTrackAtIndex(nextIndex, true)
			return
		}

		if (state.repeatMode === RepeatMode.Queue && state.queue.length > 0) {
			await this.loadTrackAtIndex(0, true)
			return
		}

		this.updatePlaybackState('stopped')
	}
}
