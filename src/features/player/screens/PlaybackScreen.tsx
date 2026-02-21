import { MovingText } from '@/components/MovingText'
import { PlayerControls } from '@/components/PlayerControls'
import { PlayerProgressBar } from '@/components/PlayerProgressbar'
import { PlayerRepeatToggle } from '@/components/PlayerRepeatToggle'
import { PlayerVolumeBar } from '@/components/PlayerVolumeBar'
import { unknownTrackImageUri } from '@/constants/images'
import { usePlayerBackground } from '@/hooks/usePlayerBackground'
import { useTrackPlayerFavorite } from '@/hooks/useTrackPlayerFavorite'
import { AppIcon, AppText, Card, Screen, useTheme } from '@/ui'
import { LinearGradient } from 'expo-linear-gradient'
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native'
import FastImage from '@/platform/components/AppImage'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useActiveTrack } from '@/services/audio/player'

export const PlaybackScreen = () => {
	const activeTrack = useActiveTrack()
	const { colors, spacing } = useTheme()
	const { imageColors } = usePlayerBackground(activeTrack?.artwork ?? unknownTrackImageUri)
	const { top, bottom } = useSafeAreaInsets()
	const { isFavorite, toggleFavorite } = useTrackPlayerFavorite()

	if (!activeTrack) {
		return (
			<Screen style={{ justifyContent: 'center', alignItems: 'center' }}>
				<ActivityIndicator color={colors.icon} />
			</Screen>
		)
	}

	return (
		<LinearGradient
			style={{ flex: 1 }}
			colors={imageColors ? [imageColors.background, imageColors.primary] : [colors.background]}
		>
			<Screen
				style={[
					styles.overlayContainer,
					{
						paddingHorizontal: spacing.lg,
					},
				]}
				edges={['left', 'right']}
			>
				<DismissPlayerSymbol />

				<View style={{ flex: 1, marginTop: top + 70, marginBottom: bottom }}>
					<Card style={styles.artworkImageContainer} padding="none">
						<FastImage
							source={{
								uri: activeTrack.artwork ?? unknownTrackImageUri,
								priority: FastImage.priority.high,
							}}
							resizeMode="cover"
							style={styles.artworkImage}
						/>
					</Card>

					<View style={{ flex: 1 }}>
						<View style={{ marginTop: 'auto' }}>
							<View style={{ height: 60 }}>
								<View style={styles.titleRow}>
									<View style={styles.trackTitleContainer}>
										<MovingText
											text={activeTrack.title ?? ''}
											animationThreshold={30}
											style={styles.trackTitleText}
										/>
									</View>

									<TouchableOpacity activeOpacity={0.8} onPress={toggleFavorite}>
										<AppIcon
											name={isFavorite ? 'heart' : 'heart-outline'}
											size={22}
											color={isFavorite ? colors.primary : colors.icon}
											style={{ marginHorizontal: 14 }}
										/>
									</TouchableOpacity>
								</View>

								{activeTrack.artist && (
									<AppText numberOfLines={1} variant="body" color="textMuted" style={{ marginTop: 6 }}>
										{activeTrack.artist}
									</AppText>
								)}
							</View>

							<PlayerProgressBar style={{ marginTop: 32 }} />
							<PlayerControls style={{ marginTop: 40 }} />
						</View>

						<PlayerVolumeBar style={{ marginTop: 'auto', marginBottom: 30 }} />

						<View style={styles.repeatRow}>
							<PlayerRepeatToggle size={30} style={{ marginBottom: 6 }} />
						</View>
					</View>
				</View>
			</Screen>
		</LinearGradient>
	)
}

const DismissPlayerSymbol = () => {
	const { top } = useSafeAreaInsets()

	return (
		<View
			style={{
				position: 'absolute',
				top: top + 8,
				left: 0,
				right: 0,
				flexDirection: 'row',
				justifyContent: 'center',
			}}
		>
			<View
				accessible={false}
				style={{
					width: 50,
					height: 8,
					borderRadius: 8,
					backgroundColor: '#fff',
					opacity: 0.7,
				}}
			/>
		</View>
	)
}

const styles = StyleSheet.create({
	overlayContainer: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.5)',
	},
	artworkImageContainer: {
		shadowOffset: {
			width: 0,
			height: 8,
		},
		shadowOpacity: 0.44,
		shadowRadius: 11.0,
		height: '45%',
		overflow: 'hidden',
	},
	artworkImage: {
		width: '100%',
		height: '100%',
		resizeMode: 'cover',
	},
	titleRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	trackTitleContainer: {
		flex: 1,
		overflow: 'hidden',
	},
	trackTitleText: {
		fontSize: 22,
		fontWeight: '700',
		color: '#fff',
	},
	repeatRow: {
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
	},
})
