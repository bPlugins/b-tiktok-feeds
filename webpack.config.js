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
 * Keeps the shared styles (bpl-tools, read-only here) inside this plugin's own controls.
 *
 * In the editor stylesheet (`index.css`) every shared rule matches only inside `.btiktokControls`, the
 * class of this block's settings and of the pop-overs they open. So the settings of other blocks, also
 * of other bPlugins blocks, keep their own look. `:where()` keeps each rule's specificity as it was.
 * Rules for components this plugin does not use are left out of `index.css` and `admin-dashboard.css`.
 */
class ScopeSharedCss {
	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;
		const postcss = require('postcss');
		const parser = require('postcss-selector-parser');

		const scope = ':where(.btiktokControls, .btiktokControls *)';
		const isOwn = selector => /\.(ttp|btiktok|wp-block-ttp)/.test(selector);
		const isHelper = name => /^(mt|mb|ml|mr|gap)\d+$/.test(name);
		const unused = {
			'index.css': /^(bPlBlockIcon|bPlNowEditing|bPlInspectorInfo|CalendarDay.*|DayPickerNavigation.*|rateUs|bPlAutoTab|mini|bPlToolbar|helpTooltip|bplItemTitle|addItem|itemAction|duplicateItem|removeItem|flex\d|bPlCustomPopover\w+|bPlColorPopover)$/,
			'admin-dashboard.css': /^(bPlVideoModal.*|bPlDashboardDemosGallery|bPlDashboardButtons|outline|white|changelogBadge|actions)$/
		};
		const unusedKeyframes = /^(bPlVideoFadeIn|bPlVideoPop)$/;

		// Adds the scope to the last part of a selector, before a pseudo-element.
		const addScope = selector => parser(root => root.each(sel => {
			const last = sel.nodes.map(node => node.type).lastIndexOf('combinator') + 1;
			const pseudo = sel.nodes.slice(last).find(node => 'pseudo' === node.type && /^::|^:(before|after)$/.test(node.value));
			const where = parser.pseudo({ value: scope });

			if (pseudo) {
				sel.insertBefore(pseudo, where);
			} else {
				sel.append(where);
			}
		})).processSync(selector);

		const classNames = (selector) => {
			const names = [];
			parser(root => root.walkClasses(node => names.push(node.value))).processSync(selector);
			return names;
		};

		const process = (name, css, js) => {
			const root = postcss.parse(css);

			root.walkAtRules(/keyframes$/, rule => {
				if (unusedKeyframes.test(rule.params)) {
					rule.remove();
				}
			});

			root.walkRules(rule => {
				if ('atrule' === rule.parent.type && /keyframes$/.test(rule.parent.name)) {
					return;
				}

				let selectors = rule.selectors.filter(s => !classNames(s).some(c => unused[name].test(c) || ('index.css' === name && isHelper(c) && !new RegExp(`\\b${c}\\b`).test(js))));

				if ('index.css' === name) {
					// Rules for the whole editor: the width override goes, the full-width rule is for this block only.
					selectors = selectors.filter(s => '.edit-post-visual-editor .editor-styles-wrapper' !== s);
					selectors = [...new Set(selectors.map(s => (/^\.(block-editor-block-list__block|wp-block)\[data-align=full\]$/.test(s) ? '.wp-block-ttp-tiktok-player[data-align=full]' : s)))];
					selectors = selectors.map(s => (isOwn(s) ? s : addScope(s.replace(/\.activeTab\b/g, '.btiktokActiveTab'))));
				}

				if (selectors.length) {
					rule.selectors = selectors;
				} else {
					rule.remove();
				}
			});

			return root.toString();
		};

		compiler.hooks.thisCompilation.tap('ScopeSharedCss', compilation => {
			compilation.hooks.processAssets.tap({ name: 'ScopeSharedCss', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 2 }, assets => {
				Object.keys(unused).filter(name => assets[name]).forEach(name => {
					const js = assets[name.replace('.css', '.js')].source().toString();
					compilation.updateAsset(name, new sources.RawSource(process(name, assets[name].source().toString(), js)));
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
			{ test: /bpl-tools[\\/](Admin[\\/])?utils[\\/]icons\.js$/, enforce: 'pre', loader: require.resolve('./src/webpack/removeUpgradeIcons.js') },
			{ test: /bpl-tools[\\/]Components[\\/].*\.js$/, enforce: 'pre', loader: require.resolve('./src/webpack/markPopovers.js') }
		]
	},
	plugins: [
		...plugins,
		new ESLintPlugin(),
		new StripGoogleFontsImport(),
		new ScopeSharedCss(),
		new AssetPhpAbspathGuard()
	],
	optimization: {}
};