import type { FC } from 'react'
import FastImage, { type FastImageProps } from 'react-native-fast-image'

type AppImageComponent = FC<FastImageProps> & {
	priority: typeof FastImage.priority
}

const AppImage = ((props: FastImageProps) => <FastImage {...props} />) as AppImageComponent

AppImage.priority = FastImage.priority

export default AppImage
