import type { AudioService } from '@/services/audio/AudioService'
import { addAudioEventListener, emitAudioEvent, getAudioState, setAudioState } from '@/services/audio/store'
import { Event, RepeatMode, type AudioEventPayload, type AudioTrack, type PlaybackStatus, type SetupPlayerOptions, type UpdatePlayerOptions } from '@/services/audio/types'
import {
	Audio,
	type AVPlaybackStatus,
	type AVPlaybackStatusSuccess,
	InterruptionModeAndroid,
	InterruptionModeIOS,
} from 'expo-av'

export class NativeAudioService implements AudioService {
	private sound: Audio.Sound | null = null
	private isSetup = false
	private playbackServiceFactory: (() => Promise<void> | void) | null = null

	async setupPlayer(options?: SetupPlayerOptions) {
		void options
		if (this.isSetup) return

		await Audio.setAudioModeAsync({
			allowsRecordingIOS: false,
			playsInSilentModeIOS: true,
			staysActiveInBackground: true,
			shouldDuckAndroid: true,
			playThroughEarpieceAndroid: false,
			interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
			interruptionModeIOS: InterruptionModeIOS.DoNotMix,
		})

		this.isSetup = true

		if (this.playbackServiceFactory) {
			await this.playbackServiceFactory()
		}
	}

	async updateOptions(options: UpdatePlayerOptions) {
		void options
		// Expo AV does not expose remote command center options in JS.
	}

	async setVolume(volume: number) {
		const nextVolume = Math.min(1, Math.max(0, volume))
		setAudioState({ volume: nextVolume })

		if (this.sound) {
			await this.sound.setVolumeAsync(nextVolume)
		}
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
		await this.unloadCurrentSound()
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
		const currentQueue = getAudioState().queue
		const tracksToAdd = Array.isArray(tracks) ? tracks : [tracks]
		const nextQueue = [...currentQueue, ...tracksToAdd]

		setAudioState({ queue: nextQueue })

		if (getAudioState().activeIndex == null && nextQueue.length > 0) {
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

		await this.unloadCurrentSound()

		if (tracks.length > 0) {
			await this.loadTrackAtIndex(0, false)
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

		if (state.queue.length === 0) return

		if (state.activeIndex == null) {
			await this.loadTrackAtIndex(0, true)
			return
		}

		if (!this.sound) {
			await this.loadTrackAtIndex(state.activeIndex, true)
			return
		}

		await this.sound.playAsync()
		this.updatePlaybackState('playing')
	}

	async pause() {
		if (!this.sound) return

		await this.sound.pauseAsync()
		this.updatePlaybackState('paused')
	}

	async stop() {
		if (this.sound) {
			await this.sound.stopAsync()
		}

		setAudioState((state) => ({
			status: 'stopped',
			progress: {
				...state.progress,
				position: 0,
			},
		}))
		this.updatePlaybackState('stopped')
	}

	async seekTo(seconds: number) {
		if (!this.sound) return

		await this.sound.setPositionAsync(Math.max(0, seconds) * 1000)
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

	private async loadTrackAtIndex(index: number, shouldPlay: boolean) {
		await this.setupPlayer()

		const queue = getAudioState().queue
		const track = queue[index]
		if (!track) return

		await this.unloadCurrentSound()

		const sound = new Audio.Sound()
		sound.setOnPlaybackStatusUpdate(this.handlePlaybackStatus)

		await sound.loadAsync(
			{ uri: String(track.url) },
			{
				shouldPlay,
				positionMillis: 0,
				volume: getAudioState().volume,
				progressUpdateIntervalMillis: 250,
			},
		)

		this.sound = sound

		const status = await sound.getStatusAsync()

		if (status.isLoaded) {
			this.syncProgressFromStatus(status)
		}

		setAudioState({
			activeIndex: index,
			status: shouldPlay ? 'playing' : 'paused',
		})

		this.emitActiveTrackChanged(index)
		this.updatePlaybackState(shouldPlay ? 'playing' : 'paused')
	}

	private async unloadCurrentSound() {
		if (!this.sound) return

		this.sound.setOnPlaybackStatusUpdate(null)
		await this.sound.unloadAsync()
		this.sound = null
	}

	private handlePlaybackStatus = (status: AVPlaybackStatus) => {
		if (!status.isLoaded) {
			const message = status.error ?? 'Unknown playback error'
			emitAudioEvent({
				type: Event.PlaybackError,
				message,
			})
			this.updatePlaybackState('error')
			return
		}

		this.syncProgressFromStatus(status)

		const nextStatus = status.isBuffering ? 'buffering' : status.isPlaying ? 'playing' : 'paused'
		if (getAudioState().status !== nextStatus) {
			this.updatePlaybackState(nextStatus)
		}

		if (status.didJustFinish && !status.isLooping) {
			void this.handleTrackFinished()
		}
	}

	private syncProgressFromStatus(status: AVPlaybackStatusSuccess) {
		setAudioState({
			progress: {
				position: (status.positionMillis ?? 0) / 1000,
				duration: (status.durationMillis ?? 0) / 1000,
				buffered: (status.playableDurationMillis ?? status.positionMillis ?? 0) / 1000,
			},
		})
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
