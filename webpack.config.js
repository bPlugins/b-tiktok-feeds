const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const DependencyExtractionWebpackPlugin = require('@wordpress/dependency-extraction-webpack-plugin');
const ESLintPlugin = require('eslint-webpack-plugin');

// WordPress 6.6+ ships the JSX runtime as `react-jsx-runtime`; this wp-scripts version would bundle a copy.
const isJsxRuntime = request => 'react/jsx-runtime' === request || 'react/jsx-dev-runtime' === request;

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return 'DependencyExtractionWebpackPlugin' !== p?.constructor?.name;
});

plugins.push(new DependencyExtractionWebpackPlugin({
	requestToExternal: request => (isJsxRuntime(request) ? 'ReactJSXRuntime' : undefined),
	requestToHandle: request => (isJsxRuntime(request) ? 'react-jsx-runtime' : undefined),
}));

/**
 * Takes the Google Fonts `@import` out of the built CSS.
 *
 * The shared dashboard styles (bpl-tools, read-only here) import Lato and Roboto from
 * fonts.googleapis.com. The dashboard then uses the system font stack, and no admin page asks
 * Google for anything.
 */
class StripGoogleFontsImport {
	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;

		compiler.hooks.thisCompilation.tap('StripGoogleFontsImport', compilation => {
			compilation.hooks.processAssets.tap({ name: 'StripGoogleFontsImport', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, assets => {
				Object.keys(assets).filter(name => name.endsWith('.css')).forEach(name => {
					const css = assets[name].source().toString();
					const stripped = css.replace(/@import\s+url\(\s*["']?https?:\/\/fonts\.googleapis\.com[^)]*\)\s*;?/g, '');

					if (stripped !== css) {
						compilation.updateAsset(name, new sources.RawSource(stripped));
					}
				});
			});
		});
	}
}

/**
 * Keeps the shared editor styles (bpl-tools, read-only here) inside this plugin's own controls.
 *
 * bpl-tools ships spacing helpers such as `.mt20` and a few rules for the whole editor. In the
 * editor stylesheet (`index.css`) the helpers are limited to this plugin's panels and the pop-overs
 * its controls open, the full-width rule to this block, and the editor width override is dropped.
 * Rules for components this plugin does not use are left out of `index.css` and `admin-dashboard.css`.
 * `:where()` keeps each rule's specificity as it was.
 */
class ScopeSharedEditorCss {
	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;
		const postcss = require('postcss');
		const scope = ':where(.bPlPanelBody, .bPlTabPanel, .ttpPanelBody, .bPlDropdownPopover)';
		const isHelper = selector => /^\.(mt|mb|ml|mr|gap)\d+$/.test(selector.trim());

		const unused = /\.(bPlBlockIcon|bPlNowEditing|bPlInspectorInfo|CalendarDay\w*|DayPickerNavigation\w*|rateUs|bPlVideoModal\w*|bPlDashboardDemosGallery)\b/;

		const dropUnused = rule => {
			const kept = rule.selectors.filter(s => !unused.test(s));

			if (!kept.length) {
				rule.remove();
			} else if (kept.length < rule.selectors.length) {
				rule.selectors = kept;
			}
		};

		const scopeRule = rule => {
			const selectors = rule.selectors.map(s => s.trim());

			if ('.edit-post-visual-editor .editor-styles-wrapper' === selectors.join(',')) {
				rule.remove();
			} else if (selectors.every(s => /\[data-align=full\]$/.test(s) && /^\.(block-editor-block-list__block|wp-block)\[/.test(s))) {
				rule.selectors = ['.wp-block-ttp-tiktok-player[data-align=full]'];
			} else if (selectors.every(isHelper) || '.components-button.has-icon .dashicon' === selectors.join(',')) {
				rule.selectors = selectors.map(s => `${scope} ${s}`);
			}
		};

		compiler.hooks.thisCompilation.tap('ScopeSharedEditorCss', compilation => {
			compilation.hooks.processAssets.tap({ name: 'ScopeSharedEditorCss', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 2 }, assets => {
				['index.css', 'admin-dashboard.css'].filter(name => assets[name]).forEach(name => {
					const root = postcss.parse(assets[name].source().toString());
					root.walkRules(dropUnused);
					if ('index.css' === name) {
						root.walkRules(scopeRule);
					}
					compilation.updateAsset(name, new sources.RawSource(root.toString()));
				});
			});
		});
	}
}

/**
 * Puts the ABSPATH guard at the top of every generated `*.asset.php`.
 *
 * WordPress.org asks that no PHP file in a plugin can be opened directly by URL. wp-scripts writes these
 * files fresh on each build, so the guard is added here rather than by hand.
 */
class AssetPhpAbspathGuard {
	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;
		const guard = "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ";

		compiler.hooks.thisCompilation.tap('AssetPhpAbspathGuard', compilation => {
			compilation.hooks.processAssets.tap({ name: 'AssetPhpAbspathGuard', stage: Compilation.PROCESS_ASSETS_STAGE_REPORT }, assets => {
				Object.keys(assets).filter(name => name.endsWith('.asset.php')).forEach(name => {
					const php = assets[name].source().toString();

					if (php.startsWith('<?php ') && !php.includes("defined( 'ABSPATH' )")) {
						compilation.updateAsset(name, new sources.RawSource(guard + php.slice('<?php '.length)));
					}
				});
			});
		});
	}
}

module.exports = {
	...defaultConfig,
	entry: {
		...defaultConfig.entry(),
		'admin-dashboard': './src/admin/dashboard.js',
	},
	module: {
		...defaultConfig.module,
		rules: [
			...defaultConfig.module.rules,
			{ test: /bpl-tools[\\/](Admin[\\/])?utils[\\/]icons\.js$/, enforce: 'pre', loader: require.resolve('./src/webpack/removeUpgradeIcons.js') }
		]
	},
	plugins: [
		...plugins,
		new ESLintPlugin(),
		new StripGoogleFontsImport(),
		new ScopeSharedEditorCss(),
		new AssetPhpAbspathGuard()
	],
	optimization: {}
};