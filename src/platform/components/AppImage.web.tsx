import type { FC } from 'react'
import { Image, type ImageProps } from 'react-native'

type ImageSourceLike = ImageProps['source'] | { uri: string; priority?: unknown }
type AppImageProps = Omit<ImageProps, 'source'> & { source: ImageSourceLike }

type AppImageComponent = FC<AppImageProps> & {
	priority: {
		low: string
		normal: string
		high: string
	}
}

const AppImage = (({ source, ...rest }: AppImageProps) => {
	if (typeof source === 'number') {
		return <Image source={source} {...rest} />
	}

	const uri = source && typeof source === 'object' && 'uri' in source ? source.uri : undefined
	return <Image source={uri ? { uri } : undefined} {...rest} />
}) as AppImageComponent

AppImage.priority = {
	low: 'low',
	normal: 'normal',
	high: 'high',
}

export default AppImage
