import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/ui/theme/ThemeProvider'
import type { ComponentProps } from 'react'

type AppIconProps = Omit<ComponentProps<typeof Ionicons>, 'color'> & {
	color?: string
}

export const AppIcon = ({ color, ...rest }: AppIconProps) => {
	const { colors } = useTheme()

	return <Ionicons color={color ?? colors.icon} {...rest} />
}
