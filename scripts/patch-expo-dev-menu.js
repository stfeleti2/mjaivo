const fs = require('fs')
const path = require('path')

const filePath = path.join(
	__dirname,
	'..',
	'node_modules',
	'expo-dev-menu',
	'ios',
	'DevMenuViewController.swift',
)

if (!fs.existsSync(filePath)) {
	process.exit(0)
}

const targetLine = '    let isSimulator = TARGET_IPHONE_SIMULATOR > 0'
const replacement = [
	'    #if targetEnvironment(simulator)',
	'    let isSimulator = true',
	'    #else',
	'    let isSimulator = false',
	'    #endif',
].join('\n')

const source = fs.readFileSync(filePath, 'utf8')

if (!source.includes(targetLine)) {
	process.exit(0)
}

const patched = source.replace(targetLine, replacement)
fs.writeFileSync(filePath, patched)

console.log('Patched expo-dev-menu for Xcode 26 simulator check.')
