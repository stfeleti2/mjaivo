import { TracksList } from '@/components/TracksList'
import { trackTitleFilter } from '@/helpers/filter'
import { generateTracksListId } from '@/helpers/miscellaneous'
import { useNavigationSearch } from '@/hooks/useNavigationSearch'
import { useTracks } from '@/store/library'
import { Card, Screen, useTheme } from '@/ui'
import { useMemo } from 'react'
import { ScrollView } from 'react-native'

export const SongsScreen = () => {
	const { spacing } = useTheme()

	const search = useNavigationSearch({
		searchBarOptions: {
			placeholder: 'Find in songs',
		},
	})

	const tracks = useTracks()

	const filteredTracks = useMemo(() => {
		if (!search) return tracks

		return tracks.filter(trackTitleFilter(search))
	}, [search, tracks])

	return (
		<Screen>
			<ScrollView
				contentInsetAdjustmentBehavior="automatic"
				style={{ paddingHorizontal: spacing.lg }}
			>
				<Card padding="none" style={{ backgroundColor: 'transparent', borderWidth: 0 }}>
					<TracksList
						id={generateTracksListId('songs', search)}
						tracks={filteredTracks}
						scrollEnabled={false}
					/>
				</Card>
			</ScrollView>
		</Screen>
	)
}
