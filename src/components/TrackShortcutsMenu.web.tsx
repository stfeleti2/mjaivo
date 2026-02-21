import type { Track } from '@/services/audio/player'
import type { PropsWithChildren } from 'react'

type TrackShortcutsMenuProps = PropsWithChildren<{ track: Track }>

export const TrackShortcutsMenu = ({ children }: TrackShortcutsMenuProps) => {
	// Web fallback: render content without native context menu actions.
	return <>{children}</>
}
