export const designTokens = {
	spacing: {
		xxs: 4,
		xs: 8,
		sm: 12,
		md: 16,
		lg: 24,
		xl: 32,
		xxl: 40,
	},
	radius: {
		sm: 8,
		md: 12,
		lg: 20,
	},
	typography: {
		caption: 12,
		body: 16,
		subtitle: 18,
		title: 22,
		display: 28,
	},
	colorSchemes: {
		dark: {
			primary: '#fc3c44',
			background: '#000000',
			surface: '#111111',
			surfaceMuted: '#1f1f1f',
			text: '#ffffff',
			textMuted: '#9ca3af',
			border: 'rgba(255,255,255,0.14)',
			icon: '#ffffff',
			maximumTrackTintColor: 'rgba(255,255,255,0.4)',
			minimumTrackTintColor: 'rgba(255,255,255,0.6)',
		},
		light: {
			primary: '#d12f36',
			background: '#f5f6f8',
			surface: '#ffffff',
			surfaceMuted: '#eceef1',
			text: '#121212',
			textMuted: '#5f6368',
			border: 'rgba(0,0,0,0.12)',
			icon: '#121212',
			maximumTrackTintColor: 'rgba(0,0,0,0.18)',
			minimumTrackTintColor: 'rgba(0,0,0,0.45)',
		},
	},
} as const

export type ThemeMode = keyof typeof designTokens.colorSchemes
export type ThemeColors = (typeof designTokens.colorSchemes)[ThemeMode]
