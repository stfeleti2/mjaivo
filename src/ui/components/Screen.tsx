import { useTheme } from '@/ui/theme/ThemeProvider'
import { type PropsWithChildren } from 'react'
import { ScrollView, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'

type ScreenProps = PropsWithChildren<{
	style?: StyleProp<ViewStyle>
	contentContainerStyle?: ScrollViewProps['contentContainerStyle']
	scroll?: boolean
	edges?: Edge[]
}>

export const Screen = ({
	children,
	style,
	contentContainerStyle,
	scroll = false,
	edges = ['top', 'left', 'right'],
}: ScreenProps) => {
	const { colors } = useTheme()

	if (!scroll) {
		return (
			<SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
				{children}
			</SafeAreaView>
		)
	}

	return (
		<SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
			<ScrollView contentContainerStyle={contentContainerStyle}>{children}</ScrollView>
		</SafeAreaView>
	)
}
