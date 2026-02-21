import { colors, fontSize } from '@/constants/tokens'
import { formatSecondsToMinutes } from '@/helpers/miscellaneous'
import { defaultStyles } from '@/styles'
import type { ViewProps } from 'react-native'
import { StyleSheet, Text, View } from 'react-native'
import { useProgress } from '@/services/audio/player'

export const PlayerProgressBar = ({ style }: ViewProps) => {
	const { duration, position } = useProgress()

	const progressRatio = duration > 0 ? Math.min(position / duration, 1) : 0
	const trackElapsedTime = formatSecondsToMinutes(position)
	const trackRemainingTime = formatSecondsToMinutes(Math.max(duration - position, 0))

	return (
		<View style={style}>
			<View style={styles.progressTrack}>
				<View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
			</View>

			<View style={styles.timeRow}>
				<Text style={styles.timeText}>{trackElapsedTime}</Text>
				<Text style={styles.timeText}>
					{'-'} {trackRemainingTime}
				</Text>
			</View>
		</View>
	)
}

const styles = StyleSheet.create({
	progressTrack: {
		height: 7,
		borderRadius: 16,
		overflow: 'hidden',
		backgroundColor: colors.maximumTrackTintColor,
	},
	progressFill: {
		height: '100%',
		backgroundColor: colors.minimumTrackTintColor,
	},
	timeRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'baseline',
		marginTop: 20,
	},
	timeText: {
		...defaultStyles.text,
		color: colors.text,
		opacity: 0.75,
		fontSize: fontSize.xs,
		letterSpacing: 0.7,
		fontWeight: '500',
	},
})
