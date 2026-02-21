import { useTheme } from '@/ui/theme/ThemeProvider'
import { type ThemeColors } from '@/ui/tokens'
import { Text, type TextProps } from 'react-native'

type TextVariant = 'caption' | 'body' | 'subtitle' | 'title'

const variantToSize: Record<TextVariant, keyof ReturnType<typeof useTheme>['typography']> = {
	caption: 'caption',
	body: 'body',
	subtitle: 'subtitle',
	title: 'title',
}

type AppTextProps = TextProps & {
	variant?: TextVariant
	color?: keyof ThemeColors
}

export const AppText = ({
	variant = 'body',
	color = 'text',
	style,
	children,
	...rest
}: AppTextProps) => {
	const { colors, typography } = useTheme()

	return (
		<Text
			style={[
				{
					color: colors[color],
					fontSize: typography[variantToSize[variant]],
				},
				style,
			]}
			{...rest}
		>
			{children}
		</Text>
	)
}
