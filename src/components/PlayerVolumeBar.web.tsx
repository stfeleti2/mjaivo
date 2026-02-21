import { colors } from '@/constants/tokens'
import { useTrackPlayerVolume } from '@/hooks/useTrackPlayerVolume'
import { Ionicons } from '@expo/vector-icons'
import type { ViewProps } from 'react-native'
import { TouchableOpacity, View } from 'react-native'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

export const PlayerVolumeBar = ({ style }: ViewProps) => {
	const { volume = 0.3, updateVolume } = useTrackPlayerVolume()

	return (
		<View style={style}>
			<View style={{ flexDirection: 'row', alignItems: 'center' }}>
				<TouchableOpacity onPress={() => updateVolume(clamp(volume - 0.1))} activeOpacity={0.7}>
					<Ionicons name="volume-low" size={20} color={colors.icon} style={{ opacity: 0.8 }} />
				</TouchableOpacity>

				<View style={{ flex: 1, height: 6, borderRadius: 6, marginHorizontal: 12, overflow: 'hidden' }}>
					<View
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 0,
							bottom: 0,
							backgroundColor: colors.maximumTrackTintColor,
						}}
					/>
					<View
						style={{
							width: `${Math.max(0, Math.min(volume, 1)) * 100}%`,
							height: '100%',
							backgroundColor: colors.minimumTrackTintColor,
						}}
					/>
				</View>

				<TouchableOpacity onPress={() => updateVolume(clamp(volume + 0.1))} activeOpacity={0.7}>
					<Ionicons name="volume-high" size={20} color={colors.icon} style={{ opacity: 0.8 }} />
				</TouchableOpacity>
			</View>
		</View>
	)
}
