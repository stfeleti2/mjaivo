import { AppText } from '@/ui/components/AppText'
import { useTheme } from '@/ui/theme/ThemeProvider'
import { type ReactNode } from 'react'
import { TouchableOpacity, type TouchableOpacityProps, View } from 'react-native'

type ButtonVariant = 'primary' | 'ghost'

type AppButtonProps = TouchableOpacityProps & {
	label: string
	variant?: ButtonVariant
	leftIcon?: ReactNode
}

export const AppButton = ({
	label,
	variant = 'primary',
	leftIcon,
	style,
	...rest
}: AppButtonProps) => {
	const { colors, spacing, radius } = useTheme()

	const isGhost = variant === 'ghost'

	return (
		<TouchableOpacity
			activeOpacity={0.85}
			style={[
				{
					backgroundColor: isGhost ? 'transparent' : colors.primary,
					borderWidth: isGhost ? 1 : 0,
					borderColor: colors.border,
					paddingVertical: spacing.sm,
					paddingHorizontal: spacing.md,
					borderRadius: radius.md,
					flexDirection: 'row',
					alignItems: 'center',
					justifyContent: 'center',
					columnGap: spacing.xs,
				},
				style,
			]}
			{...rest}
		>
			{leftIcon ? <View>{leftIcon}</View> : null}
			<AppText variant="body" color={isGhost ? 'text' : 'background'} style={{ fontWeight: '600' }}>
				{label}
			</AppText>
		</TouchableOpacity>
	)
}
