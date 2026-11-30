#!/usr/bin/env node

/**
 * Build check for the icon maps and resolvers.
 *
 * Verifies that every icon name in `GAME_ICON_IDS` and `FONT_AWESOME_ICONS`
 * resolves to a non-empty glyph, that the font files the resolvers point at
 * exist, and that the package entry re-exports the public icon API.
 *
 * Run: npm test   (or: npm run check-icons)
 */

const fs   = require('fs')
const path = require('path')
const os   = require('os')

const PACKAGE_ROOT = path.resolve(__dirname, '..')
const FONTS_INDEX  = path.join(PACKAGE_ROOT, 'src', 'ui-component-kit', 'fonts', 'index.ts')
const ENTRY_FILE   = path.join(PACKAGE_ROOT, 'src', 'ui-component-kit', 'index.tsx')
const LOG_PREFIX   = 'check-icons:'

/** Names consumers import from "@stom66/dcl-ui-component-kit". */
const REQUIRED_ENTRY_EXPORTS = [
	'FONT_AWESOME_ALIASES',
	'FONT_AWESOME_FONT_SRC',
	'FONT_AWESOME_ICONS',
	'GAME_ICON_AUTHOR_INDEX',
	'GAME_ICON_AUTHORS',
	'GAME_ICON_IDS',
	'GAME_ICONS_BUILD',
	'GAME_ICONS_FONT_SRC',
	'gameIconUrl',
	'normalizeGameIconName',
	'normalizeIconName',
	'pickStyle',
	'resolveCanonicalName',
	'resolveFontAwesomeIcon',
	'resolveGameIcon',
	'unicodeToGlyph',
]

/** Max failures printed per check before the rest are summarised. */
const MAX_REPORTED = 20

const failures = []


// MARK: fail
function fail(message) {
	failures.push(message)
}


// MARK: loadFontsModule
/**
 * Bundles `src/ui-component-kit/fonts/index.ts` with esbuild and loads it.
 * The fonts folder has no `@dcl/sdk` imports, so it runs in plain Node.
 */
function loadFontsModule() {
	const esbuild = require('esbuild')
	const outFile = path.join(os.tmpdir(), `dcl-ui-kit-fonts-${process.pid}.cjs`)

	esbuild.buildSync({
		entryPoints: [FONTS_INDEX],
		bundle     : true,
		format     : 'cjs',
		platform   : 'node',
		outfile    : outFile,
		logLevel   : 'silent',
	})

	try {
		return require(outFile)
	} finally {
		fs.rmSync(outFile, { force: true })
	}
}


// MARK: report
/** Prints at most `MAX_REPORTED` messages for one check, then a count of the rest. */
function report(label, messages) {
	if (messages.length === 0) {
		return
	}
	for (const message of messages.slice(0, MAX_REPORTED)) {
		fail(`${label}: ${message}`)
	}
	if (messages.length > MAX_REPORTED) {
		fail(`${label}: ... and ${messages.length - MAX_REPORTED} more`)
	}
}


// MARK: isNonEmptyGlyph
function isNonEmptyGlyph(glyph) {
	return typeof glyph === 'string' && glyph.length > 0 && glyph.trim().length > 0
}


// MARK: checkGameIcons
function checkGameIcons(fonts) {
	const { GAME_ICON_AUTHOR_INDEX, GAME_ICON_AUTHORS, GAME_ICON_IDS, GAME_ICONS_BUILD, gameIconUrl, resolveGameIcon } = fonts

	const problems = []
	const seenIds  = new Set()
	const seenGlyph = new Map()

	if (GAME_ICON_IDS.length === 0) {
		problems.push('GAME_ICON_IDS is empty')
	}
	if (GAME_ICON_AUTHOR_INDEX.length !== GAME_ICON_IDS.length) {
		problems.push(`GAME_ICON_AUTHOR_INDEX has ${GAME_ICON_AUTHOR_INDEX.length} entries, GAME_ICON_IDS has ${GAME_ICON_IDS.length}`)
	}
	if (GAME_ICONS_BUILD.iconCount !== GAME_ICON_IDS.length) {
		problems.push(`GAME_ICONS_BUILD.iconCount is ${GAME_ICONS_BUILD.iconCount}, GAME_ICON_IDS has ${GAME_ICON_IDS.length}`)
	}

	GAME_ICON_IDS.forEach((id, index) => {
		if (seenIds.has(id)) {
			problems.push(`duplicate id "${id}"`)
		}
		seenIds.add(id)

		const resolved = resolveGameIcon(id)
		if (!resolved) {
			problems.push(`"${id}" does not resolve`)
			return
		}
		if (resolved.id !== id) {
			problems.push(`"${id}" resolved to a different id "${resolved.id}"`)
		}
		if (resolved.index !== index) {
			problems.push(`"${id}" resolved to index ${resolved.index}, expected ${index}`)
		}
		if (!isNonEmptyGlyph(resolved.glyph)) {
			problems.push(`"${id}" has an empty glyph`)
		} else {
			const prior = seenGlyph.get(resolved.glyph)
			if (prior !== undefined) {
				problems.push(`"${id}" shares a glyph with "${prior}"`)
			}
			seenGlyph.set(resolved.glyph, id)
		}
		if (!resolved.author || !GAME_ICON_AUTHORS.includes(resolved.author)) {
			problems.push(`"${id}" has no valid author`)
		}
		if (!resolved.fontSrc) {
			problems.push(`"${id}" has no fontSrc`)
		}
		if (!gameIconUrl(id)) {
			problems.push(`"${id}" has no game-icons.net URL`)
		}
		// Every icon must also resolve through its author-qualified name.
		const slash   = id.indexOf('/')
		const bare    = slash >= 0 ? id.slice(slash + 1) : id
		const viaAuth = resolveGameIcon(`${resolved.author}/${bare}`)
		if (!viaAuth || viaAuth.index !== index) {
			problems.push(`"${id}" does not resolve as "${resolved.author}/${bare}"`)
		}
	})

	report('game icons', problems)
	return GAME_ICON_IDS.length
}


// MARK: checkFontAwesome
function checkFontAwesome(fonts) {
	const { FONT_AWESOME_ALIASES, FONT_AWESOME_ICONS, resolveFontAwesomeIcon } = fonts

	const problems = []
	const names    = Object.keys(FONT_AWESOME_ICONS)

	if (names.length === 0) {
		problems.push('FONT_AWESOME_ICONS is empty')
	}

	for (const name of names) {
		const resolved = resolveFontAwesomeIcon(name)
		if (!resolved) {
			problems.push(`"${name}" does not resolve`)
			continue
		}
		if (resolved.name !== name) {
			problems.push(`"${name}" resolved to a different name "${resolved.name}"`)
		}
		if (!isNonEmptyGlyph(resolved.glyph)) {
			problems.push(`"${name}" has an empty glyph`)
		}
		if (!resolved.fontSrc) {
			problems.push(`"${name}" has no fontSrc`)
		}
	}

	for (const [alias, target] of Object.entries(FONT_AWESOME_ALIASES)) {
		const resolved = resolveFontAwesomeIcon(alias)
		if (!resolved) {
			problems.push(`alias "${alias}" -> "${target}" does not resolve`)
		} else if (!isNonEmptyGlyph(resolved.glyph)) {
			problems.push(`alias "${alias}" has an empty glyph`)
		}
	}

	report('font awesome', problems)
	return names.length
}


// MARK: checkFontFiles
/** Every `fontSrc` the resolvers hand out must exist under the package root. */
function checkFontFiles(fonts) {
	const { FONT_AWESOME_FONT_SRC, GAME_ICONS_FONT_SRC } = fonts

	const problems = []
	const sources  = [GAME_ICONS_FONT_SRC, ...Object.values(FONT_AWESOME_FONT_SRC)]

	for (const src of sources) {
		const file = path.join(PACKAGE_ROOT, src)
		if (!fs.existsSync(file)) {
			problems.push(`font file missing: ${src}`)
		} else if (fs.statSync(file).size === 0) {
			problems.push(`font file is empty: ${src}`)
		}
	}

	report('font files', problems)
}


// MARK: checkEntryExports
/** Consumers import from the package entry, so it must re-export the icon API. */
function checkEntryExports() {
	const source   = fs.readFileSync(ENTRY_FILE, 'utf8')
	const problems = []

	for (const name of REQUIRED_ENTRY_EXPORTS) {
		const exported = new RegExp(`export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`).test(source)
		if (!exported) {
			problems.push(`src/ui-component-kit/index.tsx does not export "${name}"`)
		}
	}

	report('entry exports', problems)
}


// MARK: main
function main() {
	const fonts = loadFontsModule()

	checkEntryExports()
	checkFontFiles(fonts)
	const gameCount = checkGameIcons(fonts)
	const faCount   = checkFontAwesome(fonts)

	if (failures.length > 0) {
		for (const message of failures) {
			console.error(`${LOG_PREFIX} ${message}`)
		}
		console.error(`${LOG_PREFIX} FAILED (${failures.length} problem${failures.length === 1 ? '' : 's'})`)
		process.exitCode = 1
		return
	}

	console.log(`${LOG_PREFIX} ok: ${gameCount} game icons, ${faCount} Font Awesome icons, ${REQUIRED_ENTRY_EXPORTS.length} entry exports`)
}


main()
