import { useTheme } from '@/ui/theme/ThemeProvider'
import { type PropsWithChildren } from 'react'
import { View, type ViewProps } from 'react-native'

type CardProps = PropsWithChildren<ViewProps> & {
	padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingMap = {
	none: 0,
	sm: 'sm',
	md: 'md',
	lg: 'lg',
} as const

export const Card = ({ children, style, padding = 'md', ...rest }: CardProps) => {
	const { colors, radius, spacing } = useTheme()

	const paddingKey = paddingMap[padding]

	return (
		<View
			style={[
				{
					backgroundColor: colors.surface,
					borderRadius: radius.md,
					borderWidth: 1,
					borderColor: colors.border,
					padding: paddingKey === 0 ? 0 : spacing[paddingKey],
				},
				style,
			]}
			{...rest}
		>
			{children}
		</View>
	)
}
