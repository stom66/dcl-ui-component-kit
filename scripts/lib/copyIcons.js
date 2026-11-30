const fs   = require('fs')
const path = require('path')

const { LOG_PREFIX, PACKAGE_ROOT, resolveConsumerRoot } = require('./assets')

const FONTS_SRC_REL = path.join('src', 'ui-component-kit', 'fonts')


// MARK: copyIconResolvers
/**
 * Copies the icon maps and resolvers (`fonts/*.ts`) into `destDir`, resolved
 * against the consumer project root. The files only import each other, so the
 * copy works standalone, with no `@dcl/sdk` or kit imports.
 *
 * The TTF fonts are not copied here. `copy-assets` puts them in `assets/fonts/`.
 * @param {string} destDir  Target directory, relative to the consumer root (or absolute).
 * @returns {{ ok: boolean, reason?: string, dest?: string, files?: string[] }}
 */
function copyIconResolvers(destDir) {
	if (!destDir) {
		return { ok: false, reason: 'missing <destDir>' }
	}

	const src = path.join(PACKAGE_ROOT, FONTS_SRC_REL)
	if (!fs.existsSync(src)) {
		return { ok: false, reason: `source missing: ${src}` }
	}

	const dest  = path.resolve(resolveConsumerRoot(), destDir)
	const files = fs.readdirSync(src).filter((entry) => entry.endsWith('.ts'))
	if (files.length === 0) {
		return { ok: false, reason: `no resolver files found in ${src}` }
	}

	fs.mkdirSync(dest, { recursive: true })
	for (const file of files) {
		fs.copyFileSync(path.join(src, file), path.join(dest, file))
	}

	return { ok: true, dest, files }
}


// MARK: runCopyIcons
/** CLI handler for `copy-icons <destDir>`. */
function runCopyIcons(args) {
	const result = copyIconResolvers(args[0])

	if (result.ok) {
		console.log(`${LOG_PREFIX} copied ${result.files.length} icon resolver files → ${result.dest}`)
		console.log(`${LOG_PREFIX} fonts are separate: run  npx @stom66/dcl-ui-component-kit copy-assets`)
		return
	}

	console.error(`${LOG_PREFIX} copy-icons failed: ${result.reason || 'unknown error'}`)
	if (!args[0]) {
		console.error(`${LOG_PREFIX} usage: npx @stom66/dcl-ui-component-kit copy-icons <destDir>`)
	}
	process.exitCode = 1
}


module.exports = {
	copyIconResolvers,
	runCopyIcons,
}
