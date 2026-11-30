# Changelog

Release notes for `@stom66/dcl-ui-component-kit`. Upgrade steps for older versions are in [docs/upgrade-caveats.md](docs/upgrade-caveats.md).

## Icon names are public API

Icon names are part of the package's public API. That covers every name in `GAME_ICON_IDS` and `FONT_AWESOME_ICONS` (and `FONT_AWESOME_ALIASES`), including the `author/name` form for game icons.

- **Adding** icons is always allowed.
- **Renaming or removing** an icon needs a CHANGELOG entry that lists the old and new names, and a **major** version bump.
- When a rebuild of the game icons (`npm run build-game-icons`) drops or renames names upstream, treat it as a breaking change.
- New icons shift game-icon codepoints, so every icon release asks consumers to re-run `npx @stom66/dcl-ui-component-kit copy-assets`.
- `npm test` fails when an icon in the maps does not resolve to a glyph.

## 0.6.1

### Added

- README: icon API section (imports, `resolveGameIcon` / `resolveFontAwesomeIcon`, `TextShape` / `uiText` example, CC BY 3.0 attribution snippet).
- `copy-icons <destDir>` CLI command: copies the icon maps and resolvers for consumers who want local source.
- `npm test` (`scripts/check-icons.js`): checks that every icon name resolves to a non-empty glyph, that the font files exist, and that the package entry exports the icon API.

### Fixed

- The published package now ships `assets/fonts/LICENSE-font-awesome.txt`. `package.json` `files` listed a `LICENSE-OFL.txt` that does not exist, so the Font Awesome notice was missing from the tarball and from `copy-assets`.
