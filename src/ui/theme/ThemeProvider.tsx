import { createContext, useContext, useMemo, type PropsWithChildren } from 'react'
import { useColorScheme } from 'react-native'
import { designTokens, type ThemeColors, type ThemeMode } from '@/ui/tokens'

type ThemeContextValue = {
	mode: ThemeMode
	colors: ThemeColors
	spacing: typeof designTokens.spacing
	radius: typeof designTokens.radius
	typography: typeof designTokens.typography
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

type ThemeProviderProps = PropsWithChildren<{
	mode?: ThemeMode
}>

export const ThemeProvider = ({ children, mode }: ThemeProviderProps) => {
	const systemScheme = useColorScheme()
	const resolvedMode: ThemeMode = mode ?? (systemScheme === 'light' ? 'light' : 'dark')

	const value = useMemo<ThemeContextValue>(
		() => ({
			mode: resolvedMode,
			colors: designTokens.colorSchemes[resolvedMode],
			spacing: designTokens.spacing,
			radius: designTokens.radius,
			typography: designTokens.typography,
		}),
		[resolvedMode],
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error('useTheme must be used within ThemeProvider')
	}

	return context
}
